from flask import Blueprint, jsonify

from models import Fan

# =====================================================
# BLUEPRINT
# =====================================================

fans_bp = Blueprint(

    "fans_bp",

    __name__
)

# =====================================================
# GET FANS BY SWITCH
# =====================================================

@fans_bp.route(

    "/api/fans/<int:switch_id>",

    methods=["GET"]
)
def get_fans_by_switch(switch_id):

    try:

        fans = Fan.query.filter_by(

            switch_id=switch_id

        ).order_by(

            Fan.fan_number.asc()

        ).all()

        result = []

        for fan in fans:

            result.append({

                "fan_id":
                fan.fan_id,

                "switch_id":
                fan.switch_id,

                "chassis":
                fan.chassis,

                "fan_number":
                fan.fan_number,

                "functional_status":
                fan.functional_status,

                "speed":
                fan.speed,

                "airflow":
                fan.airflow
            })

        return jsonify(result), 200

    except Exception as e:

        return jsonify({

            "error":
            str(e)

        }), 500