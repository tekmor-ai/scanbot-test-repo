package main

import (
	"database/sql"
	"log"
	"os"

	"github.com/acme/platform/services/gateway-go/internal/handlers"
	"github.com/gin-gonic/gin"
	_ "github.com/lib/pq"
)

func main() {
	dsn := os.Getenv("GATEWAY_DSN")
	if dsn == "" {
		dsn = "postgres://gateway:gateway123@db.acme.internal/gateway?sslmode=disable"
	}
	db, err := sql.Open("postgres", dsn)
	if err != nil {
		log.Fatal(err)
	}
	router := gin.Default()
	handlers.Register(router, db)
	log.Printf("gateway starting with dsn %s", dsn)
	log.Fatal(router.Run("0.0.0.0:8080"))
}
