#!/usr/bin/env python3
"""Kiểm nối cuối-đầu và chỗ giật: chênh trung bình giữa khung liền nhau (bỏ vùng phụ đề, chữ góc). check_loop.py <thư mục jpg>"""
import os, sys
import numpy as np
from PIL import Image

def load(p):
    a = np.asarray(Image.open(p).convert("L").resize((270, 480)), np.float32)
    a[305:375] = 0; a[60:90] = 0
    return a

d = sys.argv[1]; fs = sorted(f for f in os.listdir(d) if f.endswith(".jpg"))
A = [load(os.path.join(d, f)) for f in fs]
diff = [np.abs(a - b).mean() for a, b in zip(A, A[1:])]
print("nối cuối-đầu", round(float(np.abs(A[-1] - A[0]).mean()), 2), "| đầu 0-1", round(float(diff[0]), 2),
      "| cuối", round(float(diff[-1]), 2), "| trung vị", round(float(np.median(diff)), 2))
print("chênh lớn nhất:", [(int(i), round(float(diff[i]), 1)) for i in np.argsort(diff)[::-1][:6]])
