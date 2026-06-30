# UML tools — completeness review (2026-06-30)

UML tools now live under the unified **Architecture** toolbar group
(*UML Structure* + *UML Behavior* sections), plus the *State* section for state
machines. The DSL/Mermaid path additionally renders full **sequence** diagrams.

## Shape inventory (dedicated UML shapes)

- **Structure:** `umlClass` (attribute/method sections), `umlInterface`, `umlEnum`,
  `umlPackage`, `umlComponent`, `umlNote`.
- **Behavior:** `umlActor`, `umlUseCase`, `umlState`, `umlLifeline`, `umlFragment`,
  `umlSignalSend`, `umlSignalReceive`, `umlProvidedInterface`, `umlRequiredInterface`.
- **State machine:** `stateStart` (initial), `stateEnd` (final), `stateSync`
  (fork/join bar), `activationBar`.

## Coverage by UML 2.5 diagram type

| Diagram | Status | Notes |
|---|---|---|
| **Class** | ✅ Strong | Class/Interface/Enum/Package/Note + connector arrowheads (inheritance/association/composition). |
| **Sequence** | ✅ Best-in-class | Lifeline/Actor/Activation/Fragment + full DSL timeline (fragments, notes, activations, autonumber). |
| **State machine** | ✅ Good | State (+composite via sections), initial/final, fork/join; choice via diamond. |
| **Use case** | ✅ Good | Actor + Use Case; system boundary via Package. |
| **Component** | ✅ Good | Component + provided/required (ball-and-socket). |
| **Package** | ✅ | Package. |
| **Activity** | ⚠️ Partial | Initial/final + fork/join (sync bar) + signal send/receive; **Action node** uses a generic rounded rect, decision uses diamond, swimlanes use a BPMN pool. |
| **Object** | ⚠️ Partial | No dedicated instance shape (underlined `obj:Class`); substitute `umlClass`. |
| **Deployment** | ❌ Gap | No dedicated **Node** (3D box) / **Artifact** / «device»; substitute isometric/solid blocks. |
| **Communication** | ⚠️ Partial | Objects + numbered messages (class + arrows + autonumber). |
| **Composite structure** | ⚠️ Partial | No **Port** / Part / Collaboration. |
| **Timing** | ❌ Gap | Niche; not modelled. |
| **Profile** | ❌ Gap | Niche; stereotypes via «text». |

## Prioritized gaps (recommended additions)

1. **Deployment Node + Artifact** — the biggest missing common diagram; a 3D-box
   `umlNode` and a `umlArtifact` (rect with document corner) would close it.
2. **Object / instance** — a class-like box with an underlined `name:Class` header.
3. **Port** — a small square that snaps to a component/part boundary.
4. **History pseudostate** (`H` / `H*`) for state machines.
5. **Activity Action** — a dedicated rounded-rectangle action node (today: generic capsule).

Each new shape needs: `ElementType` entry, a renderer (architectural **and** sketch),
`shape-geometry` + `register-shapes` + `shape-defaults`, a tool entry in the
Architecture group, `api.ts`, and help docs — i.e. a focused, separately-verified
change rather than a quick add.

## Strengths

Class, Sequence (notably upgraded), State machine, Use case and Component diagrams
are well covered and render in both **sketch** and **architectural** styles.
