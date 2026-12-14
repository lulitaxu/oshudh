import json
import sys


def serve(name, tools):
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        request = json.loads(line)
        method = request.get("method", "")
        request_id = request.get("id")
        if method == "initialize":
            result = {
                "protocolVersion": "2024-11-05",
                "capabilities": {"tools": {}},
                "serverInfo": {"name": name, "version": "1.0.0"},
            }
        elif method == "tools/list":
            result = {"tools": [tool["definition"] for tool in tools.values()]}
        elif method == "tools/call":
            params = request.get("params", {})
            tool = tools.get(params.get("name", ""))
            if tool is None:
                result = {
                    "content": [{"type": "text", "text": "Unknown tool"}],
                    "isError": True,
                }
            else:
                try:
                    output = tool["handler"](params.get("arguments", {}))
                    result = {
                        "content": [
                            {"type": "text", "text": json.dumps(output, ensure_ascii=False)}
                        ],
                        "isError": False,
                    }
                except Exception as error:
                    result = {
                        "content": [{"type": "text", "text": str(error)}],
                        "isError": True,
                    }
        elif method.startswith("notifications/"):
            continue
        else:
            result = {}
        if request_id is not None:
            sys.stdout.write(
                json.dumps(
                    {"jsonrpc": "2.0", "id": request_id, "result": result},
                    ensure_ascii=False,
                )
                + "\n"
            )
            sys.stdout.flush()
