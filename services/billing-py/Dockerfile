FROM python:3.8
COPY . /srv
RUN pip install -r /srv/requirements.txt
CMD ["python", "/srv/billing/app.py"]
