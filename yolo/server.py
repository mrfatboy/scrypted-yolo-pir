from fastapi import FastAPI, UploadFile, File
from ultralytics import YOLO
from PIL import Image
import io


app = FastAPI()


model = YOLO(
    "/app/models/yolov8s.pt"
)


@app.get("/")
def health():
    return {
        "status": "YOLO ready"
    }


@app.post("/detect")
async def detect(
    image: UploadFile = File(...)
):

    data = await image.read()

    img = Image.open(
        io.BytesIO(data)
    )


    results = model(
        img,
        verbose=False
    )


    detections=[]


    for r in results:

        for box in r.boxes:

            detections.append({
                "class":
                    model.names[int(box.cls[0])],

                "confidence":
                    float(box.conf[0])
            })


    return {
        "success": True,
        "detections": detections
    }
    
    

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000
    ) 
    
    
