import socket
import sys
import time

SERVICES = {
    "PostgreSQL": {"host": "localhost", "port": 5432},
    "Redis Cache": {"host": "localhost", "port": 6379},
    "RabbitMQ Broker": {"host": "localhost", "port": 5672},
    "MinIO Storage": {"host": "localhost", "port": 9000},
    "OTel Collector": {"host": "localhost", "port": 4317}
}

def check_service(name, host, port):
    try:
        # Create a TCP socket
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(2.0)
            result = s.connect_ex((host, port))
            if result == 0:
                print(f"[OK] {name} is reachable on {host}:{port}")
                return True
            else:
                print(f"[FAIL] {name} is NOT reachable on {host}:{port} (Port closed/unreachable)")
                return False
    except Exception as e:
        print(f"[ERROR] Connection attempt to {name} failed: {e}")
        return False

def main():
    print("==================================================")
    print("MedIntel AI Infrastructure Connection Verification")
    print("==================================================")
    
    all_ok = True
    for name, config in SERVICES.items():
        if not check_service(name, config["host"], config["port"]):
            all_ok = False
            
    print("==================================================")
    if all_ok:
        print("[SUCCESS] All local infrastructure containers are UP and reachable!")
        sys.exit(0)
    else:
        print("[WARNING] Some infrastructure services are currently unreachable.")
        sys.exit(1)

if __name__ == "__main__":
    main()
