---
title: Styled Flowchart
layout: tree-down
---

# Flowchart with custom styles
start [circle] "Start" { backgroundColor: "#dcfce7", strokeColor: "#16a34a" }
input [parallelogram] "User Input" { backgroundColor: "#dbeafe", strokeColor: "#2563eb" }
validate [decision] "Valid?" { backgroundColor: "#fef9c3", strokeColor: "#ca8a04" }
process [rect] "Process Data" { backgroundColor: "#e0e7ff", strokeColor: "#4f46e5" }
error [rect] "Show Error" { backgroundColor: "#fecaca", strokeColor: "#dc2626" }
result [rect] "Display Result" { backgroundColor: "#dcfce7", strokeColor: "#16a34a" }
end [circle] "End" { backgroundColor: "#fecaca", strokeColor: "#dc2626" }

start -> input
input -> validate
validate -> process "Yes" { strokeColor: "#16a34a" }
validate -> error "No" { strokeColor: "#dc2626" }
error -> input "Retry"
process -> result
result -> end
