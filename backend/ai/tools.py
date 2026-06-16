from ai.database import db

def get_offline_switches():
    return db.run("""
        SELECT
            switch_name,
            ip_address,
            status
        FROM switches
        WHERE status = 'OFFLINE'
    """)

def get_highest_cpu_switch():
    return db.run("""
        SELECT
            s.switch_name,
            sh.cpu_usage
        FROM switch_health sh
        JOIN switches s
            ON s.switch_id = sh.switch_id
        ORDER BY sh.cpu_usage DESC
        LIMIT 1
    """)

def get_critical_alerts():
    return db.run("""
        SELECT
            a.alert_id,
            s.switch_name,
            a.severity,
            a.message,
            a.created_at
        FROM alerts a
        JOIN switches s ON s.switch_id = a.switch_id
        WHERE a.severity = 'CRITICAL' AND a.resolved = 0
        ORDER BY a.created_at DESC
        LIMIT 10
    """)

def get_down_interfaces():
    return db.run("""
        SELECT
            s.switch_name,
            i.interface_name,
            i.operational_status
        FROM interfaces i
        JOIN switches s ON s.switch_id = i.switch_id
        WHERE i.operational_status = 'DOWN'
    """)

def get_fan_failures():
    return db.run("""
        SELECT
            s.switch_name,
            f.fan_number,
            f.functional_status
        FROM fans f
        JOIN switches s ON s.switch_id = f.switch_id
        WHERE f.functional_status != 'YES' AND f.functional_status != 'OK'
    """)

def get_temperature_alerts():
    return db.run("""
        SELECT
            s.switch_name,
            sh.temperature,
            COALESCE(ns.temp_warning_threshold, 70.0) as temp_warning_threshold,
            COALESCE(ns.temp_critical_threshold, 85.0) as temp_critical_threshold
        FROM switch_health sh
        JOIN switches s ON s.switch_id = sh.switch_id
        LEFT JOIN network_settings ns ON 1=1
        WHERE sh.temperature >= COALESCE(ns.temp_warning_threshold, 70.0)
    """)

def get_switch_health_summary():
    return db.run("""
        SELECT
            s.switch_name,
            sh.cpu_usage,
            sh.memory_usage,
            sh.temperature,
            sh.fan_status,
            sh.power_status
        FROM switch_health sh
        JOIN switches s ON s.switch_id = sh.switch_id
    """)

def get_network_health_summary():
    return db.run("""
        SELECT
            (SELECT COUNT(*) FROM switches WHERE status = 'ONLINE') as online_switches,
            (SELECT COUNT(*) FROM switches WHERE status = 'OFFLINE') as offline_switches,
            (SELECT ROUND(AVG(cpu_usage), 2) FROM switch_health) as avg_cpu,
            (SELECT ROUND(AVG(temperature), 2) FROM switch_health) as avg_temp,
            (SELECT COUNT(*) FROM alerts WHERE resolved = 0) as active_alerts
    """)

def get_most_alerted_switch():
    return db.run("""
        SELECT
            s.switch_name,
            COUNT(a.alert_id) as alert_count
        FROM alerts a
        JOIN switches s ON s.switch_id = a.switch_id
        WHERE a.resolved = 0
        GROUP BY s.switch_name
        ORDER BY alert_count DESC
        LIMIT 1
    """)

def get_all_switches_status():
    return db.run("""
        SELECT
            switch_name,
            ip_address,
            status,
            uptime,
            location
        FROM switches
    """)