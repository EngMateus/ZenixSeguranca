import cv2
import os
import time
import requests
from ultralytics import YOLO

MODEL_PATH = r"C:\Users\Mateus\Desktop\ZenixSec\zenix-seguranca-hub\dataset\runs\detect\train_v12\weights\best.pt"
API_URL = "http://localhost:3000/api/camera-update"

model = YOLO(MODEL_PATH)

def send_camera_update(product_name: str, count: int):
    try:
        response = requests.post(API_URL, json={
            "productName": product_name,
            "count": count
        }, timeout=5)
        return response.status_code == 200
    except Exception as e:
        print(f"Erro ao enviar para API: {e}")
        return False

def detect_realtime(source):
    print(f"Iniciando deteccao com source: {source}")
    print("Pressione 'q' para sair.\n")
    
    if isinstance(source, int):
        cap = cv2.VideoCapture(source)
    else:
        cap = cv2.VideoCapture(source, cv2.CAP_FFMPEG)
    
    if not cap.isOpened():
        if isinstance(source, int):
            print(f"Erro: Nao foi possivel abrir a camera {source}")
        else:
            print("Erro: Nao foi possivel conectar ao stream RTSP")
        return
    
    print("Conectado! Detectando produtos...\n")
    
    last_send_time = 0
    send_interval = 2
    
    while True:
        ret, frame = cap.read()
        
        if not ret:
            print("Perda de sinal...")
            continue
        
        results = model(frame, conf=0.8, imgsz=640)
        
        nutren_count = 0
        for r in results:
            if r.boxes:
                for box in r.boxes:
                    cls = int(box.cls[0])
                    if model.names[cls] == "Nutren":
                        nutren_count += 1
        
        current_time = time.time()
        if current_time - last_send_time >= send_interval:
            print(f"Enviando: {nutren_count} Nutren para API")
            send_camera_update("Nutren", nutren_count)
            last_send_time = current_time
        
        annotated_frame = results[0].plot()
        
        cv2.imshow("Deteccao de Produtos - Zenix", annotated_frame)
        
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break
    
    cap.release()
    cv2.destroyAllWindows()

def test_cameras():
    print("Testando cameras disponiveis...")
    available = []
    for i in range(5):
        cap = cv2.VideoCapture(i)
        if cap.isOpened():
            ret, frame = cap.read()
            if ret:
                print(f"Camera {i}: OK")
                available.append(i)
            cap.release()
    
    if not available:
        print("Nenhuma camera encontrada!")
    else:
        print(f"\Cameras disponiveis: {available}")
    return available

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1:
        if sys.argv[1] == "--test":
            test_cameras()
        elif sys.argv[1] == "--camera":
            camera_idx = int(sys.argv[2]) if len(sys.argv) > 2 else 0
            detect_realtime(camera_idx)
        elif sys.argv[1] == "--rtsp":
            rtsp_url = sys.argv[2] if len(sys.argv) > 2 else "rtsp://admin:admin@192.168.1.103:8554/live"
            detect_realtime(rtsp_url)
        elif sys.argv[1] == "--image":
            img_path = sys.argv[2] if len(sys.argv) > 2 else "test.jpg"
            results = model(img_path, conf=0.8, imgsz=640)
            for r in results:
                print(f"\nProdutos detectados: {len(r.boxes)}")
                if r.boxes:
                    for box in r.boxes:
                        cls = int(box.cls[0])
                        conf = float(box.conf[0])
                        class_name = model.names[cls]
                        print(f"  - {class_name}: {conf:.2%}")
        else:
            print("Uso:")
            print("  python detect_realtime.py --test           # Testar cameras")
            print("  python detect_realtime.py --camera NUMERO  # Camera especifica")
            print("  python detect_realtime.py --rtsp <URL>     # RTSP")
            print("  python detect_realtime.py --image <arq>    # Imagem")
    else:
        print("Detectando cameras...")
        available = test_cameras()
        if available:
            default_camera = available[-1]
            print(f"\nUsando camera {default_camera} (iPhone via Iriun)")
            detect_realtime(default_camera)