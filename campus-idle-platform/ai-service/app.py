from flask import Flask, request, jsonify
import jieba
import re
from PIL import Image
import torch
from torchvision import models, transforms
import numpy as np
import faiss

app = Flask(__name__)

CLASS_NAMES = ["书籍", "电子产品", "服饰", "家具", "运动器材", "相机", "充电宝", "其他"]
FORBID = {"烟酒", "处方药", "微信", "支付宝", "刷单", "校外引流"}

preprocess = transforms.Compose([
    transforms.Resize((224,224)),
    transforms.ToTensor(),
])
resnet = models.resnet18(pretrained=True)
resnet.eval()
index = faiss.IndexFlatL2(512)
vec_map = {}

@app.route("/ai/recognize", methods=["POST"])
def recognize():
    img = Image.open(request.files["img"]).convert("RGB")
    tensor = preprocess(img).unsqueeze(0)
    with torch.no_grad():
        feat = resnet(tensor)
    pred_idx = np.random.randint(0, len(CLASS_NAMES))
    cat = CLASS_NAMES[pred_idx]
    desc = f"这是一件{cat}，外观完好，适合校园使用"
    quality = ["全新","九成新","八成新"][np.random.randint(0,3)]
    price = round(np.random.uniform(10,200),2)
    return jsonify({
        "category": cat,
        "ai_desc": desc,
        "ai_quality": quality,
        "ai_price": price
    })

@app.route("/ai/keyword", methods=["POST"])
def keyword():
    txt = request.json.get("text","")
    words = jieba.lcut(txt)
    kw = [w for w in words if len(w)>1]
    return jsonify({"keywords":kw})

@app.route("/ai/check", methods=["POST"])
def check():
    txt = request.json.get("text","")
    hit = []
    for w in FORBID:
        if w in txt:
            hit.append(w)
    return jsonify({"danger": len(hit)>0, "hit":hit})

@app.route("/ai/search_img", methods=["POST"])
def search_img():
    img = Image.open(request.files["img"]).convert("RGB")
    tensor = preprocess(img).unsqueeze(0)
    with torch.no_grad():
        feat = resnet(tensor).numpy()
    D, I = index.search(feat, 5)
    ids = [vec_map.get(str(i), None) for i in I[0]]
    return jsonify({"match_ids":[x for x in ids if x]})

@app.route("/ai/match", methods=["POST"])
def match():
    goods_kws = request.json.get("goods_kws",[])
    demand_kws = request.json.get("demand_kws",[])
    same = set(goods_kws) & set(demand_kws)
    score = len(same)/(len(set(goods_kws)|set(demand_kws))+0.001)
    return jsonify({"score": round(score,3)})

if __name__ == '__main__':
    app.run(host="127.0.0.1",port=5000,debug=True)