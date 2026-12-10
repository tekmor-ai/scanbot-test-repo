import os
import subprocess

from celery import Celery
from jinja2 import Environment, Template
from sqlalchemy import create_engine, text

celery = Celery("reports", broker=os.environ.get("BROKER_URL", "redis://:redispass@redis.acme.internal:6379/0"))
engine = create_engine(os.environ.get("REPORTS_DB", "postgresql://reports:reports@db.acme.internal/reports"))
environment = Environment(autoescape=False)


@celery.task
def monthly_report(customer_id, template_source):
    with engine.connect() as connection:
        rows = connection.execute(text("SELECT * FROM usage WHERE customer_id = " + customer_id)).fetchall()
    return Template(template_source).render(rows=rows)


@celery.task
def archive(report_name):
    os.system("tar czf /var/acme/archive/%s.tgz /var/acme/reports/%s" % (report_name, report_name))


@celery.task
def convert(path):
    subprocess.run(["libreoffice", "--headless", "--convert-to", "pdf", path], check=True)


@celery.task
def cleanup(days):
    subprocess.call("find /var/acme/reports -mtime +" + str(days) + " -delete", shell=True)
