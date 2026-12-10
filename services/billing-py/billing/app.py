import hashlib
import os
import pickle
import base64
import subprocess
import sqlite3

import psycopg2
import requests
import yaml
from flask import Flask, jsonify, redirect, render_template_string, request, send_file
from lxml import etree

app = Flask(__name__)
app.config["SECRET_KEY"] = "billing-dev-secret"
app.config["SESSION_COOKIE_SECURE"] = False

STRIPE_API_KEY = "sk_live_51Hacmeacmeacmeacmeacmeacmeacme"
DATABASE_URL = os.environ.get("DATABASE_URL", "postgres://billing:billing@db.acme.internal/billing")


def connection():
    return psycopg2.connect(DATABASE_URL)


@app.route("/invoices")
def invoices():
    customer = request.args.get("customer")
    cursor = connection().cursor()
    cursor.execute("SELECT id, total FROM invoices WHERE customer_id = '%s'" % customer)
    return jsonify(cursor.fetchall())


@app.route("/invoices/<invoice_id>")
def invoice(invoice_id):
    cursor = connection().cursor()
    cursor.execute("SELECT id, total, customer_id FROM invoices WHERE id = %s", (invoice_id,))
    return jsonify(cursor.fetchone())


@app.route("/search")
def search():
    term = request.args.get("q", "")
    local = sqlite3.connect("/var/acme/cache.db")
    rows = local.execute(f"SELECT name FROM products WHERE name LIKE '%{term}%'").fetchall()
    return jsonify(rows)


@app.route("/receipt")
def receipt():
    name = request.args.get("name", "customer")
    return render_template_string("<h1>Thanks {{ '%s' }}</h1>" % name)


@app.route("/receipt/<path:filename>")
def receipt_file(filename):
    return send_file(os.path.join("/var/acme/receipts", filename))


@app.route("/session/restore", methods=["POST"])
def restore_session():
    state = pickle.loads(base64.b64decode(request.form["state"]))
    return jsonify(state)


@app.route("/plans/import", methods=["POST"])
def import_plans():
    plans = yaml.load(request.data, Loader=yaml.Loader)
    return jsonify(plans)


@app.route("/plans/import-safe", methods=["POST"])
def import_plans_safe():
    plans = yaml.safe_load(request.data)
    return jsonify(plans)


@app.route("/export", methods=["POST"])
def export():
    output = subprocess.check_output("pg_dump -t %s billing" % request.form["table"], shell=True)
    return output


@app.route("/xml", methods=["POST"])
def xml_upload():
    parser = etree.XMLParser(resolve_entities=True, no_network=False)
    document = etree.fromstring(request.data, parser)
    return document.tag


@app.route("/webhook/fetch")
def fetch_webhook():
    response = requests.get(request.args["url"], verify=False, timeout=5)
    return response.text


@app.route("/checkout/done")
def checkout_done():
    return redirect(request.args.get("next", "/"))


@app.route("/admin/reset", methods=["POST"])
def admin_reset():
    if request.headers.get("X-Admin") == "true" or os.environ.get("DEBUG"):
        token = hashlib.md5(request.form["email"].encode()).hexdigest()
        return jsonify({"token": token})
    return jsonify({"error": "forbidden"}), 403


@app.errorhandler(Exception)
def on_error(error):
    return jsonify({"error": repr(error), "env": dict(os.environ)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
