'use client';

import './styles.css';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Toolbar from './Toolbar';
import { useEffect } from 'react';

interface Props {
	onChange: (value: string) => void;
	content: string;
	description?: string;
}

export default function TipTap({ onChange, content, description = '' }: Props) {
	const editor = useEditor({
		extensions: [StarterKit, Underline],
		content: content || description || '',
		editorProps: {
			attributes: {
				class:
					'flex flex-col px-4 py-3 justify-start min-h-80 border border-gray-300 text-slate-100 items-start w-full gap-3 font-medium text-[16px] pt-4 rounded-br-md rounded-bl-md outline-none',
			},
		},
		onUpdate: ({ editor }) => {
			onChange(editor.getHTML());
		},
		immediatelyRender: false,
	});

	useEffect(() => {
		if (editor && content !== editor.getHTML()) {
			editor.commands.setContent(content || description || '');
		}
	}, [content, editor, description]);

	return (
		<div className="w-full mt-6">
			<Toolbar editor={editor} description={description} />
			<EditorContent style={{ whiteSpace: 'pre-line' }} editor={editor} />
		</div>
	);
}
