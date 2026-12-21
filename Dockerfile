FROM python

COPY . .

RUN  pip install -r requirements.txt

CMD ["gunicorn," "-w 4", "-b 0.0.0.0:8000", "main:app"]
