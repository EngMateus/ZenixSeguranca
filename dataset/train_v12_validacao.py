
from ultralytics import YOLO


# validando augmentations

model = YOLO("yolov8m.pt")

results = model.train(
    data=r"C:\Users\Mateus\Desktop\ZenixSec\zenix-seguranca-hub\dataset\data.yaml",
    epochs=100,
    imgsz=960,
    batch=8,
    project=r"C:\Users\Mateus\Desktop\ZenixSec\zenix-seguranca-hub\dataset\runs\detect",
    name="train_v12_validacao",
    exist_ok=True,

    # Augmentations
    hsv_h=0.02,
    hsv_s=0.9,
    hsv_v=0.5,
    degrees=10.0,
    translate=0.15,
    scale=0.5,
    mosaic=0.8,
    mixup=0.2,
    copy_paste=0.3,
    fliplr=0.5,
    erasing=0.3,

    # Learning
    lr0=0.003,
    lrf=0.01,
    weight_decay=0.0005
)