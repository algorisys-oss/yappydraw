import * as vscode from 'vscode';
import { VIEW_TYPE, YappyEditorProvider } from './yappy-editor-provider';

let untitledCount = 0;

export function activate(context: vscode.ExtensionContext): void {
    context.subscriptions.push(
        YappyEditorProvider.register(context),

        // A new, unsaved drawing. VS Code asks where to put it on the first save.
        vscode.commands.registerCommand('yappy.newDrawing', async () => {
            untitledCount += 1;
            const uri = vscode.Uri.from({ scheme: 'untitled', path: `drawing-${untitledCount}.yappy` });
            await vscode.commands.executeCommand('vscode.openWith', uri, VIEW_TYPE);
        }),
    );
}

export function deactivate(): void { /* nothing held outside context.subscriptions */ }
