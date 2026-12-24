# Chạy một lô chương trình bằng Python thật (cho check-py.js). stdin: JSON [{src, stdin}], stdout: JSON kết quả.
import builtins, io, json, signal, sys, warnings

warnings.simplefilter("ignore")


class Timeout(BaseException):
    pass


def alarm(*_):
    raise Timeout()


signal.signal(signal.SIGALRM, alarm)


def run(case):
    out, log = io.StringIO(), []
    res = {"err": None, "line": None, "vars": {}, "log": log}
    queue = list(case["stdin"])

    def fake_input(*a):
        if a:
            out.write(str(a[0]))
        if not queue:
            raise EOFError()
        return queue.pop(0)

    def fake_print(*a, **k):
        k.setdefault("file", out)
        builtins.print(*a, **k)

    def toi(x): log.append(["toi", [x]])
    def tuoi(a=None): log.append(["tuoi", [] if a is None else [a]])
    def hat(): log.append(["hat", []])
    def trong(): log.append(["trong", []])

    env = {"__builtins__": {**builtins.__dict__, "print": fake_print, "input": fake_input}}
    env.update(toi=toi, tuoi=tuoi, hat=hat, trong=trong)
    skip = set(env)
    signal.setitimer(signal.ITIMER_REAL, 0.5)
    try:
        code = compile(case["src"], "<p>", "exec")
        res["compiled"] = True
        exec(code, env)
    except Timeout:
        res["err"] = "TIMEOUT"
    except SyntaxError as e:
        res["err"], res["line"] = type(e).__name__, e.lineno
    except BaseException as e:
        res["err"] = type(e).__name__
        tb = e.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == "<p>":
                res["line"] = tb.tb_lineno
            tb = tb.tb_next
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)
    res["out"] = out.getvalue()[:200000]
    for k, v in env.items():
        if k in skip or k == "__builtins__" or callable(v) and not isinstance(v, type):
            continue
        try:
            text = repr(v)
        except Exception:
            continue
        if " at 0x" not in text and "object" not in text and len(text) < 20000:
            res["vars"][k] = text
    return res


json.dump([run(c) for c in json.load(sys.stdin)], sys.stdout)
