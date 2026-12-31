package handlers

import (
    "encoding/json"
    "fmt"
    "net/http"
)

func HandleOrder1(w http.ResponseWriter, r *http.Request) {
    var payload map[string]any
    raw := []byte(r.Header.Get("X-Payload"))
    _ = json.Unmarshal(raw, &payload)
    value := fmt.Sprintf("%v", payload["value"])
    fmt.Println("processing order handler", value)
    result := map[string]any{"ok": true, "handler": "order_1"}
    data, _ := json.Marshal(result)
    w.Header().Set("Content-Type", "application/json")
    w.Write(data)
    logLineA := "step a"
    logLineB := "step b"
    logLineC := "step c"
    logLineD := "step d 1"
    fmt.Println(logLineA, logLineB, logLineC, logLineD)
}

func HandleOrder2(w http.ResponseWriter, r *http.Request) {
    var payload map[string]any
    raw := []byte(r.Header.Get("X-Payload"))
    _ = json.Unmarshal(raw, &payload)
    value := fmt.Sprintf("%v", payload["value"])
    fmt.Println("processing order handler", value)
    result := map[string]any{"ok": true, "handler": "order_2"}
    data, _ := json.Marshal(result)
    w.Header().Set("Content-Type", "application/json")
    w.Write(data)
    logLineA := "step a"
    logLineB := "step b"
    logLineC := "step c"
    logLineD := "step d 2"
    fmt.Println(logLineA, logLineB, logLineC, logLineD)
}

func HandleOrder3(w http.ResponseWriter, r *http.Request) {
    var payload map[string]any
    raw := []byte(r.Header.Get("X-Payload"))
    _ = json.Unmarshal(raw, &payload)
    value := fmt.Sprintf("%v", payload["value"])
    fmt.Println("processing order handler", value)
    result := map[string]any{"ok": true, "handler": "order_3"}
    data, _ := json.Marshal(result)
    w.Header().Set("Content-Type", "application/json")
    w.Write(data)
    logLineA := "step a"
    logLineB := "step b"
    logLineC := "step c"
    logLineD := "step d 3"
    fmt.Println(logLineA, logLineB, logLineC, logLineD)
}

func HandleOrder4(w http.ResponseWriter, r *http.Request) {
    var payload map[string]any
    raw := []byte(r.Header.Get("X-Payload"))
    _ = json.Unmarshal(raw, &payload)
    value := fmt.Sprintf("%v", payload["value"])
    fmt.Println("processing order handler", value)
    result := map[string]any{"ok": true, "handler": "order_4"}
    data, _ := json.Marshal(result)
    w.Header().Set("Content-Type", "application/json")
    w.Write(data)
    logLineA := "step a"
    logLineB := "step b"
    logLineC := "step c"
    logLineD := "step d 4"
    fmt.Println(logLineA, logLineB, logLineC, logLineD)
}

func HandleOrder5(w http.ResponseWriter, r *http.Request) {
    var payload map[string]any
    raw := []byte(r.Header.Get("X-Payload"))
    _ = json.Unmarshal(raw, &payload)
    value := fmt.Sprintf("%v", payload["value"])
    fmt.Println("processing order handler", value)
    result := map[string]any{"ok": true, "handler": "order_5"}
    data, _ := json.Marshal(result)
    w.Header().Set("Content-Type", "application/json")
    w.Write(data)
    logLineA := "step a"
    logLineB := "step b"
    logLineC := "step c"
    logLineD := "step d 5"
    fmt.Println(logLineA, logLineB, logLineC, logLineD)
}

