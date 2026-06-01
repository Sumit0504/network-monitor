from models import db
from models import Alert

# =====================================================
# CREATE ALERT
# =====================================================

def create_alert(
    switch_id,
    severity,
    metric_type,
    metric_value,
    message
):

    existing = Alert.query.filter_by(
        switch_id=switch_id,
        metric_type=metric_type,
        resolved=False
    ).first()

    # AVOID DUPLICATE ALERTS
    if existing:
        return

    alert = Alert(

        switch_id=switch_id,

        severity=severity,

        metric_type=metric_type,

        metric_value=str(metric_value),

        message=message
    )

    db.session.add(alert)

    db.session.commit()