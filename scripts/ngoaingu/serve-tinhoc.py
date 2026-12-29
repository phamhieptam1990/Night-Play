"""Máy chủ thử trang Tin học: phục vụ landing/ cùng ./shared và ./learn của gốc repo. Dùng: python3 scripts/ngoaingu/serve-tinhoc.py [cổng=8124] [địa chỉ=127.0.0.1]
Muốn điện thoại cùng Wi-Fi mở được thì chạy với địa chỉ 0.0.0.0."""
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        self.directory = ROOT if path.startswith(("/shared/", "/learn/")) else os.path.join(ROOT, "landing")
        return super().translate_path(path)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8124
HOST = sys.argv[2] if len(sys.argv) > 2 else "127.0.0.1"
class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # robot mở 4 trang cùng lúc: hàng đợi mặc định (5) làm rớt kết nối


Server((HOST, PORT), Handler).serve_forever()
