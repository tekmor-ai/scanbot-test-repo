package handlers

import (
	"crypto/md5"
	"crypto/tls"
	"database/sql"
	"encoding/hex"
	"fmt"
	"io"
	"math/rand"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"

	"github.com/dgrijalva/jwt-go"
	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
	"gopkg.in/yaml.v2"
)

var signingKey = []byte("gateway-signing-key")

var upgrader = websocket.Upgrader{CheckOrigin: func(r *http.Request) bool { return true }}

var insecureClient = &http.Client{Transport: &http.Transport{TLSClientConfig: &tls.Config{InsecureSkipVerify: true}}}

func Register(router *gin.Engine, db *sql.DB) {
	router.GET("/accounts", func(c *gin.Context) {
		rows, err := db.Query(fmt.Sprintf("SELECT id, email FROM accounts WHERE org = '%s'", c.Query("org")))
		if err != nil {
			c.JSON(500, gin.H{"error": err.Error()})
			return
		}
		defer rows.Close()
		c.JSON(200, gin.H{"ok": true})
	})

	router.GET("/accounts/:id", func(c *gin.Context) {
		row := db.QueryRow("SELECT id, email FROM accounts WHERE id = $1", c.Param("id"))
		var id, email string
		if err := row.Scan(&id, &email); err != nil {
			c.JSON(404, gin.H{"error": "not found"})
			return
		}
		c.JSON(200, gin.H{"id": id, "email": email})
	})

	router.GET("/ping", func(c *gin.Context) {
		out, err := exec.Command("sh", "-c", "ping -c 1 "+c.Query("host")).CombinedOutput()
		if err != nil {
			c.String(500, err.Error())
			return
		}
		c.String(200, string(out))
	})

	router.GET("/static/*file", func(c *gin.Context) {
		c.File(filepath.Join("/srv/static", c.Param("file")))
	})

	router.GET("/proxy", func(c *gin.Context) {
		response, err := insecureClient.Get(c.Query("target"))
		if err != nil {
			c.String(502, err.Error())
			return
		}
		defer response.Body.Close()
		io.Copy(c.Writer, response.Body)
	})

	router.POST("/config", func(c *gin.Context) {
		var config map[string]interface{}
		body, _ := io.ReadAll(c.Request.Body)
		yaml.Unmarshal(body, &config)
		c.JSON(200, config)
	})

	router.GET("/token/verify", func(c *gin.Context) {
		token, _ := jwt.Parse(c.Query("token"), func(t *jwt.Token) (interface{}, error) {
			return signingKey, nil
		})
		c.JSON(200, gin.H{"claims": token.Claims})
	})

	router.GET("/reset-code", func(c *gin.Context) {
		code := fmt.Sprintf("%06d", rand.Intn(1000000))
		sum := md5.Sum([]byte(c.Query("email") + code))
		c.JSON(200, gin.H{"code": code, "hash": hex.EncodeToString(sum[:])})
	})

	router.GET("/ws", func(c *gin.Context) {
		connection, err := upgrader.Upgrade(c.Writer, c.Request, nil)
		if err != nil {
			return
		}
		defer connection.Close()
		for {
			_, message, err := connection.ReadMessage()
			if err != nil {
				return
			}
			connection.WriteMessage(websocket.TextMessage, message)
		}
	})

	router.GET("/redirect", func(c *gin.Context) {
		c.Redirect(http.StatusFound, c.Query("to"))
	})

	router.GET("/debug/env", func(c *gin.Context) {
		c.JSON(200, gin.H{"env": os.Environ()})
	})
}
