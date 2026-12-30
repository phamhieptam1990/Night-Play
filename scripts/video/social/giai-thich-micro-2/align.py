#!/usr/bin/env python3
"""Dùng lại align.py của Video 3 với đường dẫn của Video Micro 2 (đọc, không sửa bản gốc)."""
import os, runpy, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paths
runpy.run_path(os.path.join(paths.V3, "align.py"), run_name="__main__")
