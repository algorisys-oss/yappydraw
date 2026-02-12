# YappyDSL Examples

This folder contains example DSL files demonstrating various use cases of the YappyDraw DSL format.

## How to Use

1. Open YappyDraw
2. Click **Menu > Import from Text** (or press `Ctrl+Shift+I`)
3. Copy and paste any example into the dialog
4. Click **Import Diagram**

## Examples

| File | Description | Layout |
|------|-------------|--------|
| `01-simple-flowchart.dsl` | Basic login flow | tree-down |
| `02-flowchart-left-right.dsl` | Horizontal order flow | tree-right |
| `03-mindmap.dsl` | Indentation-based mindmap | tree-right |
| `04-infrastructure-diagram.dsl` | Cloud architecture | tree-down |
| `05-bpmn-process.dsl` | BPMN process flow | tree-right |
| `06-bpmn-with-pools.dsl` | BPMN with swimlanes | tree-right |
| `07-uml-class-diagram.dsl` | UML class relationships | tree-down |
| `08-sequence-diagram.dsl` | API sequence diagram | sequence |
| `09-data-structures.dsl` | Data structure shapes | grid |
| `10-styled-flowchart.dsl` | Custom colors and styles | tree-down |
| `11-radial-layout.dsl` | Radial topic map | radial |
| `12-bezier-and-elbow-edges.dsl` | Edge type demo | tree-down |
| `13-json-format.json` | JSON format example | tree-down |
| `14-decision-tree.dsl` | Database decision tree | tree-down |
| `15-bottom-up-tree.dsl` | Bottom-up org chart | tree-up |
| `16-shapes-showcase.dsl` | All shape types | grid |

## Text DSL Syntax

```
---
title: My Diagram
layout: tree-down
---

# Comments start with #

nodeId [shape] "Label" { style }
fromId -> toId "Edge Label"
```

### Edge Types
- `->` Arrow (straight)
- `--` Line (no arrowhead)
- `~>` Bezier curve arrow
- `=>` Elbow connector arrow

### Layout Strategies
`tree-down`, `tree-up`, `tree-right`, `tree-left`, `grid`, `sequence`, `radial`, `manual`
