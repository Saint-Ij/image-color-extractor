FROM python

COPY . .

RUN  pip install -r requirements.txt

CMD ["gunicorn", "-b", "0.0.0.0:10000", "main:app"]
