from netmiko import ConnectHandler
from datetime import datetime
import pandas as pd
import pymysql
import time
import os
import re
from dotenv import load_dotenv
# from app import socketio

load_dotenv()

# =====================================================
# CONFIGURATION
# =====================================================

CORE_SWITCH = {
    "device_type": "alcatel_aos",
    "host": "192.168.10.98",
    "username": "admin",
    "password": "Admin@123",
    "port": 22,
    "global_delay_factor": 2, 
}

EDGE_SWITCHES = [
    "192.168.10.211",
]

INTERVAL = 180  # 3 minutes
TRIGGER_FILE = "/tmp/nexus_run_now.flag"  # API writes this; Net.py deletes it
CSV_FOLDER = "switch_health_logs"

os.makedirs(CSV_FOLDER, exist_ok=True)

# =====================================================
# DATABASE CONNECTION
# =====================================================

def get_db():
    return pymysql.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "network_monitor"),
        cursorclass=pymysql.cursors.DictCursor
    )
# =====================================================
# UPDATE SWITCH STATUS
# =====================================================

def update_switch_status(ip, status):

    conn = None

    try:

        conn = get_db()

        with conn.cursor() as cursor:

            cursor.execute("""

                UPDATE switches

                SET status=%s

                WHERE ip_address=%s

            """, (
                status,
                ip
            ))

        conn.commit()

        print(
            f"✅ Status Updated: {ip} -> {status}"
        )

    except Exception as e:

        print(
            f"❌ Status Update Error: {e}"
        )

    finally:

        if conn:
            conn.close()
# =====================================================
# GET SWITCH ID
# =====================================================

def get_switch_id(cursor, ip):

    # =========================================
    # CHECK EXISTING SWITCH
    # =========================================

    cursor.execute(
        """
        SELECT switch_id
        FROM switches
        WHERE ip_address=%s
        """,
        (ip,)
    )

    row = cursor.fetchone()

    if row:
        return row["switch_id"]

    # =========================================
    # AUTO REGISTER SWITCH
    # =========================================

    switch_type = "CORE"

    if ip in EDGE_SWITCHES:
        switch_type = "EDGE"

    switch_name = f"{switch_type}-SW-{ip.split('.')[-1]}"

    cursor.execute(
        """
        INSERT INTO switches
        (
            switch_name,
            ip_address,
            switch_type,
            model,
            status
        )
        VALUES (%s,%s,%s,%s,%s)
        """,
        (
            switch_name,
            ip,
            switch_type,
            "Alcatel OS6900",
            "ONLINE"
        )
    )

    print(f"✅ New switch registered: {ip}")

    return cursor.lastrowid

# =====================================================
# GET THRESHOLDS FROM DATABASE
# =====================================================

def get_thresholds(cursor):

    cursor.execute("""

        SELECT *

        FROM network_settings

        LIMIT 1

    """)

    settings = cursor.fetchone()

    if not settings:

        return {

            "temp_warning_threshold": 45,

            "temp_critical_threshold": 55,
        }

    return settings

# =====================================================
# INSERT / UPDATE HEALTH
# =====================================================

# =====================================================
# INSERT / UPDATE HEALTH
# =====================================================

def update_health_to_db(
    ip,
    cpu,
    memory,
    temperature,
    fan
):

    conn = None

    try:

        conn = get_db()

        with conn.cursor() as cursor:

            switch_id = get_switch_id(
                cursor,
                ip
            )

            # =========================================
            # LOAD SETTINGS
            # =========================================

            settings = get_thresholds(cursor)


            temp_warning = settings["temp_warning_threshold"]

            temp_critical = settings["temp_critical_threshold"]

            if not switch_id:

                print(
                    f"❌ Switch not found: {ip}"
                )

                return

            # =========================================
            # UPDATE CURRENT HEALTH
            # =========================================

            cursor.execute("""

                INSERT INTO switch_health
                (
                    switch_id,
                    cpu_usage,
                    memory_usage,
                    temperature,
                    fan_status,
                    power_status
                )

                VALUES
                (
                    %s,%s,%s,%s,%s,'NORMAL'
                )

                ON DUPLICATE KEY UPDATE

                    cpu_usage=VALUES(cpu_usage),

                    memory_usage=VALUES(memory_usage),

                    temperature=VALUES(temperature),

                    fan_status=VALUES(fan_status),

                    power_status=VALUES(power_status),

                    checked_at=CURRENT_TIMESTAMP

            """, (
                switch_id,
                cpu,
                memory,
                temperature,
                fan
            ))

            # =========================================
            # INSERT HEALTH HISTORY
            # =========================================

            cursor.execute("""

                INSERT INTO switch_health_logs
                (
                    switch_id,
                    cpu_usage,
                    memory_usage,
                    temperature,
                    fan_status,
                    power_status
                )

                VALUES
                (
                    %s,%s,%s,%s,%s,'NORMAL'
                )

            """, (
                switch_id,
                cpu,
                memory,
                temperature,
                fan
            ))

            # =========================================
            # CPU ALERT
            # =========================================

            # if cpu >= cpu_warning:

            #     cursor.execute("""

            #         INSERT INTO alerts
            #         (
            #             switch_id,
            #             severity,
            #             metric_type,
            #             metric_value,
            #             message
            #         )

            #         VALUES
            #         (
            #             %s,%s,%s,%s,%s
            #         )

            #     """, (
            #         switch_id,
            #         "WARNING",
            #         "CPU",
            #         str(cpu),
            #         f"High CPU detected on {ip}"
            #     ))

            #     print(
            #         f"⚠ CPU ALERT CREATED: {ip}"
            #     )

            # =========================================
            # TEMPERATURE ALERT
            # =========================================
            
            if temperature >= temp_critical:
            
                severity = "CRITICAL"
            
            elif temperature >= temp_warning:
            
                severity = "WARNING"
            
            else:
            
                severity = None
            
            
            # =========================================
            # ALERT ENGINE
            # =========================================
            
            if severity:
            
                # =====================================
                # CHECK EXISTING ACTIVE ALERT
                # =====================================
            
                cursor.execute("""
                    SELECT alert_id
                    FROM alerts
                    WHERE switch_id=%s
                    AND metric_type='TEMPERATURE'
                    AND resolved=0
                """, (switch_id,))
            
                existing_alert = cursor.fetchone()
            
                # =====================================
                # UPDATE EXISTING ALERT
                # =====================================
            
                if existing_alert:
                
                    cursor.execute("""
                        UPDATE alerts
                        SET
                            severity=%s,
                            metric_value=%s,
                            message=%s
                        WHERE alert_id=%s
                    """, (
                        severity,
                        str(temperature),
                        f"High temperature detected on {ip}",
                        existing_alert["alert_id"]
                    ))
            
                # =====================================
                # CREATE NEW ALERT
                # =====================================
            
                else:
                
                    cursor.execute("""
                        INSERT INTO alerts
                        (
                            switch_id,
                            severity,
                            metric_type,
                            metric_value,
                            message,
                            resolved
                        )
                        VALUES
                        (
                            %s,%s,%s,%s,%s,0
                        )
                    """, (
                        switch_id,
                        severity,
                        "TEMPERATURE",
                        str(temperature),
                        f"High temperature detected on {ip}"
                    ))
            
            # =====================================
            # AUTO RESOLVE ALERT
            # =====================================
            
            else:
            
                cursor.execute("""
                    UPDATE alerts
                    SET
                        resolved=1,
                        resolved_at=CURRENT_TIMESTAMP
                    WHERE switch_id=%s
                    AND metric_type='TEMPERATURE'
                    AND resolved=0
                """, (switch_id,))
            # =========================================
            # AUTO STATUS ENGINE
            # =========================================

            device_status = "ONLINE"

            # WARNING STATE

            # WARNING

            if temperature >= temp_warning:
            
                device_status = "WARNING"

            # CRITICAL

            if (
            
                temperature >= temp_critical

                or

                fan == "FAILED"

            ):

                device_status = "CRITICAL"

            # =========================================
            # UPDATE SWITCH STATUS
            # =========================================

            cursor.execute("""

                UPDATE switches

                SET status=%s

                WHERE switch_id=%s

            """, (
                device_status,
                switch_id
            ))

        conn.commit()
        

        print(
            f"✅ Health updated: {ip}"
        )

    except Exception as e:

        print(
            f"❌ Health DB Error: {e}"
        )

        update_switch_status(
            ip,
            "OFFLINE"
        )

    finally:

        if conn:
            conn.close()
# =====================================================
# UPDATE PORTS
# =====================================================

def update_ports_to_db(ip, port_rows):

    try:
        conn = get_db()

        with conn.cursor() as cursor:

            switch_id = get_switch_id(cursor, ip)

            if not switch_id:
                print(f"❌ Switch not found: {ip}")
                return

            for port in port_rows:

                # =====================================
                # CHECK OLD STATUS
                # =====================================

                cursor.execute("""
                    SELECT interface_id, operational_status
                    FROM interfaces
                    WHERE switch_id=%s
                    AND interface_name=%s
                """, (
                    switch_id,
                    port["Port"]
                ))

                old_row = cursor.fetchone()

                old_status = None
                interface_id = None

                if old_row:
                    old_status = old_row["operational_status"]
                    interface_id = old_row["interface_id"]

                # =====================================
                # UPSERT INTERFACE
                # =====================================

                cursor.execute("""
                    INSERT INTO interfaces
                    (
                        switch_id,
                        interface_name,
                        operational_status
                    )
                    VALUES (%s,%s,%s)

                    ON DUPLICATE KEY UPDATE
                        operational_status=VALUES(operational_status),
                        last_changed=CURRENT_TIMESTAMP
                """, (
                    switch_id,
                    port["Port"],
                    port["Status"]
                ))

                # =====================================
                # GET INTERFACE ID
                # =====================================

                cursor.execute("""
                    SELECT interface_id
                    FROM interfaces
                    WHERE switch_id=%s
                    AND interface_name=%s
                """, (
                    switch_id,
                    port["Port"]
                ))

                interface_row = cursor.fetchone()

                if interface_row:
                    interface_id = interface_row["interface_id"]

                # =====================================
                # INSERT STATUS LOG IF CHANGED
                # =====================================

                if old_status and old_status != port["Status"]:

                    cursor.execute("""
                        INSERT INTO interface_status_logs
                        (
                            interface_id,
                            previous_status,
                            current_status
                        )
                        VALUES (%s,%s,%s)
                    """, (
                        interface_id,
                        old_status,
                        port["Status"]
                    ))

        conn.commit()

        print(f"✅ Ports updated: {ip}")

    except Exception as e:
        print(f"❌ Port DB Error: {e}")

    finally:
        if conn:
            conn.close()

# =====================================================
# UPDATE FAN DATA
# =====================================================

def update_fans_to_db(ip, fan_rows):

    conn = None

    try:

        conn = get_db()

        with conn.cursor() as cursor:

            switch_id = get_switch_id(
                cursor,
                ip
            )

            if not switch_id:

                print(
                    f"❌ Switch not found: {ip}"
                )

                return

            # =====================================
            # UPSERT FAN ROWS
            # =====================================

            for fan in fan_rows:

                cursor.execute("""

                    INSERT INTO fans
                    (
                        switch_id,
                        chassis,
                        fan_number,
                        functional_status,
                        speed,
                        airflow
                    )

                    VALUES
                    (
                        %s,%s,%s,%s,%s,%s
                    )

                    ON DUPLICATE KEY UPDATE

                        functional_status =
                        VALUES(functional_status),

                        speed =
                        VALUES(speed),

                        airflow =
                        VALUES(airflow),

                        created_at =
                        CURRENT_TIMESTAMP

                """,
                 
                (

                    switch_id,

                    fan["Chassis"],

                    re.sub(r"\D", "", str(fan["Fan"])) or 0,

                    fan["Status"],
                    
        
                    int(fan["Speed"]),

                    fan["Airflow"]

                ))

        conn.commit()

        print(
            f"✅ Fan data updated: {ip}"
        )

    except Exception as e:

        print(
            f"❌ Fan DB Error: {e}"
        )

    finally:

        if conn:
            conn.close()
            
            
# =====================================================
# INSERT SYSTEM LOG
# =====================================================

def insert_log(ip, message, severity="INFO", log_type="SYSTEM"):

    try:
        conn = get_db()

        with conn.cursor() as cursor:

            switch_id = get_switch_id(cursor, ip)

            cursor.execute("""
                INSERT INTO system_logs
                (
                    switch_id,
                    log_type,
                    severity,
                    message,
                    created_at
                )
                VALUES (%s,%s,%s,%s, NOW())
            """, (
                switch_id,
                log_type,
                severity,
                message
            ))

        conn.commit()

    except Exception as e:
        print(f"❌ Log Error: {e}")

    finally:
        if conn:
            conn.close()

# =====================================================
# CSV FOLDERS
# =====================================================

def create_switch_folders(switch_type, switch_ip):

    folder_name = f"{switch_type}-{switch_ip}"

    base_path = f"{CSV_FOLDER}/{folder_name}"

    health_path = f"{base_path}/health"
    ports_path = f"{base_path}/ports"
    fan_path = f"{base_path}/fan"

    os.makedirs(health_path, exist_ok=True)
    os.makedirs(ports_path, exist_ok=True)
    os.makedirs(fan_path, exist_ok=True)

    return health_path, ports_path, fan_path

# =====================================================
# PARSERS
# =====================================================

def parse_interfaces(output):

    ports = []

    for line in output.splitlines():

        line = line.strip()

        # =====================================
        # MATCH PORT ROW
        # =====================================

        if re.match(r"^\d+/\d+", line):

            parts = line.split()

            # Expected:
            # 1/1/1 enable up 0 0 ""

            if len(parts) >= 3:

                port = parts[0]

                # =====================================
                # LINK STATUS COLUMN
                # =====================================

                raw_status = parts[2].upper()

                # =====================================
                # NORMALIZE STATUS
                # =====================================

                if raw_status == "UP":

                    status = "UP"

                elif raw_status == "DOWN":

                    status = "DOWN"

                else:

                    status = "EMPTY"

                ports.append({

                    "Port": port,

                    "Status": status
                })

    return ports

def parse_temperature(output):

    for line in output.splitlines():

        line = line.strip()

        # =====================================
        # MATCH TEMPERATURE TABLE ROW
        # =====================================

        if re.match(r"^\d+/", line):

            parts = line.split()

            # Example:
            # 1/CMMA  36  15 to 59 ...

            if len(parts) >= 2:

                try:

                    return float(parts[1])

                except:
                    pass

    return 0.0

def parse_fan(output):

    output = output.upper()

    if "RUNNING" in output or "OK" in output:
        return "ON"

    if "FAULT" in output or "FAILED" in output:
        return "FAILED"

    return "OFF"

# =====================================================
# PARSE FAN TABLE
# =====================================================

# =====================================================
# PARSE FAN TABLE
# =====================================================

def parse_fan_table(output):

    fan_rows = []

    lines = output.splitlines()

    for line in lines:

        line = line.strip()

        # =====================================
        # MATCH FAN ROW
        # =====================================

        if re.match(r"^\d+/\d+", line):

            parts = re.split(r"\s+", line)

            # =====================================
            # EDGE FORMAT
            # 1/1  1  YES  13900
            # =====================================

            if len(parts) == 4:

                fan_rows.append({

                    "Chassis":
                    parts[0],

                    "Fan":
                    parts[1],

                    "Status":
                    parts[2],

                    "Speed":
                    parts[3],

                    "Airflow":
                    " ".join(parts[4:])
                })

            # =====================================
            # CORE FORMAT
            # 1/1 1 YES 7800 Front to Rear
            # =====================================

            elif len(parts) >= 5:

                fan_rows.append({

                    "Chassis":
                    parts[0],

                    "Fan":
                    parts[1],

                    "Status":
                    parts[2],

                    "Speed":
                    parts[3],

                    "Airflow":
                    " ".join(parts[4:])
                })

    return fan_rows

def parse_health(output):

    cpu = 0.0

    memory = 0.0

    for line in output.splitlines():

        line_lower = line.lower()

        # =====================================
        # CPU
        # =====================================

        if "cpu" in line_lower:

            numbers = re.findall(
                r"\d+(?:\.\d+)?",
                line
            )

            if numbers:

                cpu = float(numbers[-1])

        # =====================================
        # MEMORY
        # =====================================

        if (
            "memory" in line_lower
            or "mem" in line_lower
        ):

            numbers = re.findall(
                r"\d+(?:\.\d+)?",
                line
            )

            if numbers:

                memory = float(numbers[-1])

    return cpu, memory

# =====================================================
# BUILD DATA
# =====================================================

def build_switch_health(ip, temp_out, fan_out, health_out):

    temperature = parse_temperature(temp_out)

    fan = parse_fan(fan_out)

    cpu, memory = parse_health(health_out)

    row = {
        "Timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "Switch_IP": ip,
        "CPU_%": cpu,
        "Memory_%": memory,
        "Fan_Status": fan,
        "Temperature": temperature
    }

    return [row], cpu, memory, temperature, fan

def build_port_rows(ip, int_out):

    ports = parse_interfaces(int_out)

    rows = []

    for port in ports:

        rows.append({
            "Timestamp": datetime.now(),
            "Switch_IP": ip,
            "Port": port["Port"],
            "Status": port["Status"]
        })

    return rows, ports

def build_fan_rows(ip, fan_out):

    fans = parse_fan_table(fan_out)

    rows = []

    for fan in fans:

        rows.append({

            "Timestamp":
            datetime.now(),

            "Switch_IP":
            ip,

            "Chassis":
            fan["Chassis"],

            "Fan":
            fan["Fan"],

            "Status":
            fan["Status"],

            "Speed":
            fan["Speed"],

            "Airflow":
            fan["Airflow"]
        })

    return rows

# =====================================================
# CSV UPDATE
# =====================================================

def update_csv(file_path, new_rows, key_columns):

    # =========================================
    # EMPTY DATA PROTECTION
    # =========================================

    if not new_rows:

        print(f"⚠ No rows to save: {file_path}")

        return

    new_df = pd.DataFrame(new_rows)

    # =========================================
    # FILE EXISTS
    # =========================================

    if os.path.exists(file_path):

        try:

            if os.path.getsize(file_path) == 0:

                old_df = pd.DataFrame()

            else:

                old_df = pd.read_csv(file_path)

        except Exception:

            old_df = pd.DataFrame()

        # =====================================
        # REMOVE DUPLICATES
        # =====================================

        if not old_df.empty:

            for _, row in new_df.iterrows():

                condition = pd.Series(
                    [True] * len(old_df),
                    index=old_df.index
                )

                for key in key_columns:

                    condition = (
                        condition &
                        (old_df[key] == row[key])
                    )

                old_df = old_df[~condition]

            updated_df = pd.concat(
                [old_df, new_df],
                ignore_index=True
            )

        else:

            updated_df = new_df

    else:

        updated_df = new_df

    # =========================================
    # SAVE CSV
    # =========================================

    updated_df.to_csv(
        file_path,
        index=False
    )

    print(f"✅ CSV Updated: {file_path}")

# =====================================================
# CORE SWITCH
# =====================================================

def get_core_health(conn):

    print("\n🔷 Fetching CORE SWITCH Data")

    int_out = conn.send_command(
        "show interfaces alias",
        delay_factor=2
    )

    temp_out = conn.send_command(
        "show temperature",
        delay_factor=2
    )

    fan_out = conn.send_command(
        "show fan",
        delay_factor=2
    )

    health_out = conn.send_command(
        "show health",
        delay_factor=2
    )

    ip = CORE_SWITCH["host"]

    health_rows, cpu, memory, temperature, fan = build_switch_health(
        ip,
        temp_out,
        fan_out,
        health_out
    )

    port_rows, ports = build_port_rows(ip, int_out)

    fan_rows = build_fan_rows(
    ip,
    fan_out
    )

    health_path, ports_path, fan_path = create_switch_folders(
    "CORE",
    ip
    )


    update_csv(
        f"{health_path}/health.csv",
        health_rows,
        ["Switch_IP"]
    )

    update_csv(
        f"{ports_path}/ports.csv",
        port_rows,
        ["Switch_IP", "Port"]
    )

    update_csv(
        f"{fan_path}/fan.csv",
        fan_rows,
        ["Switch_IP", "Fan"]
    )

    update_health_to_db(
        ip,
        cpu,
        memory,
        temperature,
        fan
    )

    update_ports_to_db(
        ip,
        ports
    )

    update_fans_to_db(
        ip,
        fan_rows
    )

    

    # insert_log(
    #     ip,
    #     f"Core switch polled successfully | CPU={cpu}% MEM={memory}% TEMP={temperature}C",
    #     severity="INFO",
    #     log_type="HEALTH"
    # )
    # =========================================
    # CORE ONLINE
    # =========================================
    

# =====================================================
# EDGE SWITCHES
# =====================================================

def get_edge_health(core_conn, edge_ip):

    print(f"\n🔶 Connecting to EDGE: {edge_ip}")

    try:

        # =========================================
        # START TELNET SESSION
        # =========================================

        core_conn.write_channel(
            f"telnet {edge_ip}\n"
        )

        time.sleep(5)

        output = core_conn.read_channel()


        # =========================================
        # SEND USERNAME
        # =========================================

        core_conn.write_channel("admin\n")

        time.sleep(3)

        output = core_conn.read_channel()


        # =========================================
        # SEND PASSWORD
        # =========================================

        core_conn.write_channel("Admin@123\n")

        time.sleep(5)

        output = core_conn.read_channel()


        # =========================================
        # VERIFY LOGIN SUCCESS
        # =========================================

        if (
            "invalid" in output.lower()
            or "failure" in output.lower()
            or "incorrect" in output.lower()
        ):

            raise Exception(
                "EDGE LOGIN FAILED"
            )

        # =========================================
        # CLEAR BUFFER
        # =========================================

        core_conn.clear_buffer()

        # =========================================
        # GET INTERFACE DATA
        # =========================================

        int_out = core_conn.send_command_timing(
            "show interfaces alias",
            delay_factor=3
        )


        # =========================================
        # GET TEMPERATURE
        # =========================================

        temp_out = core_conn.send_command_timing(
            "show temperature",
            delay_factor=2
        )

        # =========================================
        # GET FAN
        # =========================================

        fan_out = core_conn.send_command_timing(
            "show fan",
            delay_factor=2
        )

        # =========================================
        # GET HEALTH
        # =========================================

        health_out = core_conn.send_command_timing(
            "show health",
            delay_factor=2
        )

        # =========================================
        # BUILD HEALTH DATA
        # =========================================

        health_rows, cpu, memory, temperature, fan = build_switch_health(
            edge_ip,
            temp_out,
            fan_out,
            health_out
        )

        # =========================================
        # BUILD PORT DATA
        # =========================================

        port_rows, ports = build_port_rows(
            edge_ip,
            int_out
        )

        fan_rows = build_fan_rows(
            edge_ip,
            fan_out
        )


        # =========================================
        # NO PORTS FOUND
        # =========================================

        if len(port_rows) == 0:

            raise Exception(
                "NO PORT DATA PARSED"
            )

        # =========================================
        # CREATE CSV FOLDERS
        # =========================================

        health_path, ports_path, fan_path = create_switch_folders(
            "EDGE",
            edge_ip
        )

        # =========================================
        # SAVE HEALTH CSV
        # =========================================

        update_csv(
            f"{health_path}/health.csv",
            health_rows,
            ["Switch_IP"]
        )

        # =========================================
        # SAVE PORT CSV
        # =========================================

        update_csv(
            f"{ports_path}/ports.csv",
            port_rows,
            ["Switch_IP", "Port"]
        )

        update_csv(
            f"{fan_path}/fan.csv",
            fan_rows,
            ["Switch_IP", "Fan"]
        )

        # =========================================
        # UPDATE DATABASE
        # =========================================

        update_health_to_db(
            edge_ip,
            cpu,
            memory,
            temperature,
            fan
        )

        update_ports_to_db(
            edge_ip,
            ports
        )

        update_fans_to_db(
            edge_ip,
            fan_rows
        )

        # =========================================
        # INSERT LOG
        # =========================================

        # insert_log(
        #     edge_ip,
        #     f"Edge switch polled successfully | CPU={cpu}% MEM={memory}% TEMP={temperature}C",
        #     severity="INFO",
        #     log_type="HEALTH"
        # )
        

    except Exception as e:

        print(f"❌ EDGE ERROR: {e}")

        # =====================================
        # MARK EDGE OFFLINE
        # =====================================

        update_switch_status(
            edge_ip,
            "OFFLINE"
        )

        # insert_log(
        #     edge_ip,
        #     f"Failed to poll edge switch: {e}",
        #     severity="ERROR",
        #     log_type="SYSTEM"
        # )

    finally:

        try:

            core_conn.write_channel("exit\n")

            time.sleep(2)

            core_conn.read_channel()

        except:
            pass
# =====================================================
# MONITORING CYCLE (extracted so manual trigger reuses it)
# =====================================================

def run_monitoring_cycle():
    """Execute one full monitoring cycle (core + all edge switches)."""
    print("\n========================================")
    print("🚀 NETWORK MONITOR CYCLE STARTED")
    print(f"   {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("========================================")

    try:
        core_conn = ConnectHandler(**CORE_SWITCH)
        print("✅ Connected to CORE SWITCH")

        get_core_health(core_conn)

        for edge_ip in EDGE_SWITCHES:
            get_edge_health(core_conn, edge_ip)

        core_conn.disconnect()
        print("\n✅ Monitoring Cycle Completed")

    except Exception as e:
        print(f"\n❌ MAIN ERROR: {e}")
        update_switch_status(CORE_SWITCH["host"], "OFFLINE")


# =====================================================
# MAIN LOOP
# =====================================================

while True:
    # Remove trigger file if it exists (manual run requested by API)
    triggered = False
    try:
        if os.path.exists(TRIGGER_FILE):
            os.remove(TRIGGER_FILE)
            triggered = True
            print("⚡ MANUAL RUN TRIGGERED via API")
    except Exception:
        pass

    run_monitoring_cycle()

    # Wait INTERVAL seconds, but wake up early if trigger file appears
    waited = 0
    POLL_STEP = 5  # check every 5 seconds for trigger
    while waited < INTERVAL:
        time.sleep(POLL_STEP)
        waited += POLL_STEP
        if os.path.exists(TRIGGER_FILE):
            print("⚡ Early wake-up: manual trigger detected")
            break
