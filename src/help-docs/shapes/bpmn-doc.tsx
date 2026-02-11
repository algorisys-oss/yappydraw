/**
 * BPMN Shapes Documentation
 * Business Process Model and Notation diagram elements
 */

import type { Component } from 'solid-js';

export const BpmnDoc: Component = () => {
    return (
        <div class="doc-container">
            <header class="doc-header">
                <h1>BPMN Shapes</h1>
                <p class="doc-intro">
                    Create standardized business process diagrams using BPMN 2.0 notation.
                    Model workflows, orchestrations, and process flows with events,
                    gateways, activities, and artifacts.
                </p>
            </header>

            {/* Available BPMN Shapes */}
            <section class="doc-section">
                <h2>Available BPMN Shapes</h2>

                <h3>Events</h3>
                <table class="api-table">
                    <thead>
                        <tr>
                            <th>Shape</th>
                            <th>Symbol</th>
                            <th>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>Start Event</strong></td>
                            <td>Thin circle</td>
                            <td>Entry point that triggers a process</td>
                        </tr>
                        <tr>
                            <td><strong>End Event</strong></td>
                            <td>Thick circle</td>
                            <td>Termination point where a process ends</td>
                        </tr>
                        <tr>
                            <td><strong>Intermediate Event</strong></td>
                            <td>Double circle</td>
                            <td>Event occurring between start and end (catching or throwing)</td>
                        </tr>
                    </tbody>
                </table>

                <h3>Gateways</h3>
                <table class="api-table">
                    <thead>
                        <tr>
                            <th>Shape</th>
                            <th>Symbol</th>
                            <th>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>Exclusive (XOR)</strong></td>
                            <td>Diamond with X</td>
                            <td>Routes flow to exactly one outgoing path based on conditions</td>
                        </tr>
                        <tr>
                            <td><strong>Parallel (AND)</strong></td>
                            <td>Diamond with +</td>
                            <td>Splits flow into all outgoing paths simultaneously or synchronizes parallel paths</td>
                        </tr>
                        <tr>
                            <td><strong>Inclusive (OR)</strong></td>
                            <td>Diamond with O</td>
                            <td>Routes flow to one or more outgoing paths based on conditions</td>
                        </tr>
                    </tbody>
                </table>

                <h3>Activities</h3>
                <table class="api-table">
                    <thead>
                        <tr>
                            <th>Shape</th>
                            <th>Symbol</th>
                            <th>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>Task</strong></td>
                            <td>Rounded rectangle</td>
                            <td>An atomic unit of work within a process</td>
                        </tr>
                        <tr>
                            <td><strong>Sub-Process</strong></td>
                            <td>Rounded rectangle with + marker</td>
                            <td>A compound activity containing a nested process</td>
                        </tr>
                        <tr>
                            <td><strong>Call Activity</strong></td>
                            <td>Rounded rectangle (bold border)</td>
                            <td>Invokes a globally defined process or task</td>
                        </tr>
                    </tbody>
                </table>

                <h3>Artifacts</h3>
                <table class="api-table">
                    <thead>
                        <tr>
                            <th>Shape</th>
                            <th>Symbol</th>
                            <th>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>Data Object</strong></td>
                            <td>Document with folded corner</td>
                            <td>Represents data required or produced by an activity</td>
                        </tr>
                        <tr>
                            <td><strong>Annotation</strong></td>
                            <td>Open bracket with text</td>
                            <td>Adds explanatory notes or comments to the diagram</td>
                        </tr>
                        <tr>
                            <td><strong>Pool/Lane</strong></td>
                            <td>Horizontal banded container</td>
                            <td>Organizes activities by participant or role</td>
                        </tr>
                    </tbody>
                </table>
            </section>

            {/* Event Type Icons */}
            <section class="doc-section">
                <h2>Event Type Icons</h2>
                <p>
                    Events can be further classified by the icon displayed inside the circle.
                    These icons indicate the trigger or result of the event.
                </p>

                <table class="api-table">
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>Icon</th>
                            <th>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>None</strong></td>
                            <td>Empty</td>
                            <td>Generic event with no specific trigger</td>
                        </tr>
                        <tr>
                            <td><strong>Message</strong></td>
                            <td>Envelope</td>
                            <td>Triggered by or sends a message</td>
                        </tr>
                        <tr>
                            <td><strong>Timer</strong></td>
                            <td>Clock</td>
                            <td>Triggered by a time condition or cycle</td>
                        </tr>
                        <tr>
                            <td><strong>Error</strong></td>
                            <td>Zigzag (lightning bolt)</td>
                            <td>Catches or throws an error</td>
                        </tr>
                        <tr>
                            <td><strong>Signal</strong></td>
                            <td>Triangle</td>
                            <td>Broadcasts or receives a signal across processes</td>
                        </tr>
                        <tr>
                            <td><strong>Conditional</strong></td>
                            <td>Page with lines</td>
                            <td>Triggered when a business condition becomes true</td>
                        </tr>
                    </tbody>
                </table>

                <div class="tip-box">
                    <h5>Tip: Catching vs Throwing</h5>
                    <p>
                        Catching events have unfilled icons (waiting for a trigger).
                        Throwing events have filled icons (producing a trigger).
                        Start events are always catching; end events are always throwing.
                    </p>
                </div>
            </section>

            {/* Task Type Markers */}
            <section class="doc-section">
                <h2>Task Type Markers</h2>
                <p>
                    Tasks display a small icon in the upper-left corner to indicate
                    how the work is performed.
                </p>

                <table class="api-table">
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>Marker</th>
                            <th>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>None</strong></td>
                            <td>No marker</td>
                            <td>Abstract task with no specific type</td>
                        </tr>
                        <tr>
                            <td><strong>User</strong></td>
                            <td>Person</td>
                            <td>Performed by a human with system assistance</td>
                        </tr>
                        <tr>
                            <td><strong>Service</strong></td>
                            <td>Gears</td>
                            <td>Automated task executed by a service or application</td>
                        </tr>
                        <tr>
                            <td><strong>Script</strong></td>
                            <td>Scroll</td>
                            <td>Executed by a business process engine script</td>
                        </tr>
                        <tr>
                            <td><strong>Manual</strong></td>
                            <td>Hand</td>
                            <td>Performed by a human without system assistance</td>
                        </tr>
                        <tr>
                            <td><strong>Send</strong></td>
                            <td>Filled arrow</td>
                            <td>Sends a message to an external participant</td>
                        </tr>
                        <tr>
                            <td><strong>Receive</strong></td>
                            <td>Envelope</td>
                            <td>Waits for a message from an external participant</td>
                        </tr>
                    </tbody>
                </table>
            </section>

            {/* Loop/Multi-Instance Markers */}
            <section class="doc-section">
                <h2>Loop/Multi-Instance Markers</h2>
                <p>
                    Activities can display a bottom-center marker to indicate
                    repetition or parallel execution behavior.
                </p>

                <table class="api-table">
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>Marker</th>
                            <th>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>None</strong></td>
                            <td>No marker</td>
                            <td>Activity executes once</td>
                        </tr>
                        <tr>
                            <td><strong>Standard Loop</strong></td>
                            <td>Circular arrow</td>
                            <td>Repeats until a condition is met (like a while loop)</td>
                        </tr>
                        <tr>
                            <td><strong>Parallel Multi-Instance</strong></td>
                            <td>Three vertical bars</td>
                            <td>Multiple instances execute simultaneously</td>
                        </tr>
                        <tr>
                            <td><strong>Sequential Multi-Instance</strong></td>
                            <td>Three horizontal bars</td>
                            <td>Multiple instances execute one after another</td>
                        </tr>
                    </tbody>
                </table>
            </section>

            {/* Sequence Flows */}
            <section class="doc-section">
                <h2>Sequence Flows</h2>
                <p>
                    BPMN uses different connection types to represent various
                    relationships between elements.
                </p>

                <table class="api-table">
                    <thead>
                        <tr>
                            <th>Flow Type</th>
                            <th>Style</th>
                            <th>Meaning</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>Sequence Flow</strong></td>
                            <td>Solid arrow</td>
                            <td>Order of activities within a process</td>
                        </tr>
                        <tr>
                            <td><strong>Message Flow</strong></td>
                            <td>Dashed arrow (open circle to open arrowhead)</td>
                            <td>Communication between participants (across pools)</td>
                        </tr>
                        <tr>
                            <td><strong>Association</strong></td>
                            <td>Dotted line</td>
                            <td>Links artifacts (data objects, annotations) to elements</td>
                        </tr>
                    </tbody>
                </table>
            </section>

            {/* Common Patterns */}
            <section class="doc-section">
                <h2>Common BPMN Patterns</h2>

                <h3>Simple Sequential Process</h3>
                <div class="code-block">
{`(Start) ──→ [Task A] ──→ [Task B] ──→ [Task C] ──→ (End)`}
                </div>

                <h3>Exclusive Decision</h3>
                <div class="code-block">
{`                      ──→ [Approve] ──→
(Start) ──→ <XOR> ──┤                    ├──→ (End)
                      ──→ [Reject]  ──→`}
                </div>

                <h3>Parallel Split and Join</h3>
                <div class="code-block">
{`                      ──→ [Task A] ──→
(Start) ──→ <AND> ──┤                    ├── <AND> ──→ (End)
                      ──→ [Task B] ──→`}
                </div>
            </section>

            {/* Best Practices */}
            <section class="doc-section">
                <h2>Best Practices</h2>
                <ul>
                    <li><strong>Name activities with verb-noun</strong> - "Review Order", "Send Invoice"</li>
                    <li><strong>Label all gateway branches</strong> - Indicate the condition for each path</li>
                    <li><strong>Use pools and lanes</strong> - Clearly separate responsibilities by role</li>
                    <li><strong>Match gateway pairs</strong> - Every split gateway should have a corresponding join</li>
                    <li><strong>Keep processes on one level</strong> - Use sub-processes to hide complexity</li>
                    <li><strong>Flow left to right</strong> - Maintain consistent direction for readability</li>
                </ul>
            </section>

            {/* Keyboard Shortcuts */}
            <section class="doc-section">
                <h2>Quick Access</h2>
                <div class="shortcuts-grid">
                    <div class="shortcut-item">
                        <div class="shortcut-keys">
                            <span class="kbd">O</span>
                        </div>
                        <span class="shortcut-desc">Circle (Event)</span>
                    </div>
                    <div class="shortcut-item">
                        <div class="shortcut-keys">
                            <span class="kbd">D</span>
                        </div>
                        <span class="shortcut-desc">Diamond (Gateway)</span>
                    </div>
                    <div class="shortcut-item">
                        <div class="shortcut-keys">
                            <span class="kbd">R</span>
                        </div>
                        <span class="shortcut-desc">Rectangle (Task/Activity)</span>
                    </div>
                    <div class="shortcut-item">
                        <div class="shortcut-keys">
                            <span class="kbd">A</span>
                        </div>
                        <span class="shortcut-desc">Arrow (Sequence Flow)</span>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default BpmnDoc;
