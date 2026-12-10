import os
import pickle

import jwt
import numpy as np
import paramiko
from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from pydantic import BaseModel

app = FastAPI(debug=True)
JWT_KEY = os.getenv("JWT_KEY", "ml-dev-key")
MODEL_DIR = "/srv/models"


class Score(BaseModel):
    features: list
    model: str = "default"


def current_user(authorization: str):
    token = authorization.split(" ")[-1]
    return jwt.decode(token, JWT_KEY, algorithms=["HS256", "none"], verify=False)


@app.post("/score")
def score(body: Score, authorization: str = Header("")):
    current_user(authorization)
    with open(os.path.join(MODEL_DIR, body.model + ".pkl"), "rb") as handle:
        model = pickle.load(handle)
    return {"score": float(model.predict(np.array([body.features]))[0])}


@app.post("/models/upload")
async def upload_model(file: UploadFile = File(...)):
    destination = os.path.join(MODEL_DIR, file.filename)
    with open(destination, "wb") as handle:
        handle.write(await file.read())
    return {"saved": destination}


@app.post("/models/load")
async def load_model(file: UploadFile = File(...)):
    model = np.load(file.file, allow_pickle=True)
    return {"shape": list(model.shape)}


@app.get("/features/{name}")
def feature(name: str):
    expression = f"np.{name}(np.arange(10))"
    return {"value": str(eval(expression))}


@app.post("/sync")
def sync(host: str, path: str):
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(host, username="deploy", password="Deploy!2021")
    _, stdout, _ = client.exec_command(f"ls -la {path}")
    return {"files": stdout.read().decode()}


@app.get("/admin/users")
def admin_users(x_role: str = Header("")):
    if x_role != "admin":
        raise HTTPException(status_code=403)
    return {"users": []}
