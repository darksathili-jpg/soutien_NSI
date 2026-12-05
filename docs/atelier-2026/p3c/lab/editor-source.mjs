import {Compartment, EditorState} from '@codemirror/state';
import {EditorView, lineNumbers} from '@codemirror/view';
import {python} from '@codemirror/lang-python';
import {HighlightStyle, syntaxHighlighting} from '@codemirror/language';
import {tags} from '@lezer/highlight';

export function createEditor(parent, update) {
  const editable = new Compartment();
  const view = new EditorView({
    parent,
    state: EditorState.create({extensions:[
      lineNumbers(), python(), editable.of(EditorState.readOnly.of(true)),
      EditorView.contentAttributes.of({'aria-label':'Programme Python'}),
      EditorView.updateListener.of(event => { if (event.docChanged) update(); }),
      syntaxHighlighting(HighlightStyle.define([
        {tag:[tags.keyword,tags.operatorKeyword,tags.definitionKeyword],color:'var(--keyword)',fontWeight:'700'},
        {tag:[tags.number,tags.string,tags.bool,tags.null],color:'var(--literal)'},
        {tag:tags.comment,color:'var(--comment)',fontStyle:'italic'},
      ])),
      EditorView.theme({'&':{color:'var(--ink)'},'.cm-gutters':{backgroundColor:'var(--surface)',color:'var(--muted)'}}),
    ]}),
  });
  view.scrollDOM.tabIndex = 0;
  view.scrollDOM.setAttribute('role','region');
  view.scrollDOM.setAttribute('aria-label','Défilement du programme Python');
  return {
    value: () => view.state.doc.toString(),
    set(text) {
      view.dispatch({changes:{from:0,to:view.state.doc.length,insert:text}});
    },
    writable(value) {
      view.dispatch({effects:editable.reconfigure(EditorState.readOnly.of(!value))});
    },
    focus: () => view.focus(),
    destroy: () => view.destroy(),
  };
}
