# -*- coding: utf-8 -*-
"""路径与请求安全助手(scripts/ 下构建脚本共用)。

safe_join: 拼接路径并校验结果不越出根目录,阻断 ``../`` 穿越。
safe_urlopen: 校验协议与主机白名单后再发起请求,防 SSRF;
本机回环地址允许 http(本地 Piper 等服务)。
"""
import os
import urllib.parse
import urllib.request


def safe_join(root, *parts):
    """拼接 root 与 parts,校验解析后的真实路径仍在 root 内。"""
    base = os.path.realpath(root)
    target = os.path.realpath(os.path.join(base, *[str(p) for p in parts]))
    if os.path.commonpath([base, target]) != base:
        raise ValueError("path escapes root %r: %r" % (root, os.path.join(*[str(p) for p in parts])))
    return target


def safe_urlopen(url, allowed_hosts=(), timeout=60, headers=None, data=None, method=None):
    """校验 url 主机白名单后打开请求;非回环地址必须是 https。"""
    parsed = urllib.parse.urlparse(url)
    host = (parsed.hostname or "").lower()
    loopback_http = parsed.scheme == "http" and host in ("127.0.0.1", "localhost", "::1")
    allowlisted_https = parsed.scheme == "https" and host in {h.lower() for h in allowed_hosts}
    if not loopback_http and not allowlisted_https:
        raise ValueError("blocked non-allowlisted url: %r" % url)
    req = urllib.request.Request(url, headers=headers or {}, data=data, method=method)
    return urllib.request.urlopen(req, timeout=timeout)
