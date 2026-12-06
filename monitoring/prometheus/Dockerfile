FROM prom/prometheus:v3.16.0

COPY prometheus.yml /etc/prometheus/prometheus.yml

# Retenção curta: o disco da VM é pequeno.
CMD ["--config.file=/etc/prometheus/prometheus.yml", \
     "--storage.tsdb.path=/prometheus", \
     "--storage.tsdb.retention.time=7d"]
