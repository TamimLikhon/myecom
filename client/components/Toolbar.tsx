'use client';

import { useEffect } from 'react';
import { BiBold, BiItalic } from 'react-icons/bi';
import { FaListUl, FaQuoteLeft, FaUnderline } from 'react-icons/fa';
import { MdFormatStrikethrough, MdUndo } from 'react-icons/md';
import { LuHeading2 } from 'react-icons/lu';
import { LiaListOlSolid } from 'react-icons/lia';
import { IoMdRedo } from 'react-icons/io';
import { IoCode } from 'react-icons/io5';
import type { Editor } from '@tiptap/react';

interface Props {
	editor: Editor | null;
	description?: string;
}

export default function Toolbar({ editor, description }: Props) {
	useEffect(() => {
		if (editor && description) {
			editor.commands.setContent(description);
		}
	}, [description, editor]);

	if (!editor) return null;

	const btnClass = (active: boolean) =>
		active ? 'bg-primary text-white p-2 rounded-lg' : 'text-primary';
	const chain = () => editor.chain().focus() as any;

	return (
		<div className="px-4 py-3 rounded-tl-md rounded-tr-md flex justify-between items-center gap-5 w-full flex-wrap border border-gray-300">
			<div className="flex justify-start items-center gap-5 w-full lg:w-10/12 flex-wrap">
				<button
					onClick={(e) => {
						e.preventDefault();
						chain().toggleBold().run();
					}}
					className={btnClass(editor.isActive('bold'))}
				>
					<BiBold className="w-5 h-5" />
				</button>

				<button
					onClick={(e) => {
						e.preventDefault();
						chain().toggleItalic().run();
					}}
					className={btnClass(editor.isActive('italic'))}
				>
					<BiItalic className="w-5 h-5" />
				</button>

				<button
					onClick={(e) => {
						e.preventDefault();
						chain().toggleUnderline().run();
					}}
					className={btnClass(editor.isActive('underline'))}
				>
					<FaUnderline className="w-5 h-5" />
				</button>

				<button
					onClick={(e) => {
						e.preventDefault();
						chain().toggleStrike().run();
					}}
					className={btnClass(editor.isActive('strike'))}
				>
					<MdFormatStrikethrough className="w-5 h-5" />
				</button>

				<button
					onClick={(e) => {
						e.preventDefault();
						chain().toggleHeading({ level: 2 }).run();
					}}
					className={btnClass(editor.isActive('heading', { level: 2 }))}
				>
					<LuHeading2 className="w-5 h-5" />
				</button>

				<button
					onClick={(e) => {
						e.preventDefault();
						chain().toggleBulletList().run();
					}}
					className={btnClass(editor.isActive('bulletList'))}
				>
					<FaListUl className="w-5 h-5" />
				</button>

				<button
					onClick={(e) => {
						e.preventDefault();
						chain().toggleOrderedList().run();
					}}
					className={btnClass(editor.isActive('orderedList'))}
				>
					<LiaListOlSolid className="w-5 h-5" />
				</button>

				<button
					onClick={(e) => {
						e.preventDefault();
						chain().toggleBlockquote().run();
					}}
					className={btnClass(editor.isActive('blockquote'))}
				>
					<FaQuoteLeft className="w-5 h-5" />
				</button>

				<button
					onClick={(e) => {
						e.preventDefault();
						chain().setCode().run();
					}}
					className={btnClass(editor.isActive('code'))}
				>
					<IoCode className="w-5 h-5" />
				</button>

				<button
					onClick={(e) => {
						e.preventDefault();
						chain().undo().run();
					}}
					className="text-primary"
				>
					<MdUndo className="w-5 h-5" />
				</button>

				<button
					onClick={(e) => {
						e.preventDefault();
						chain().redo().run();
					}}
					className="text-primary"
				>
					<IoMdRedo className="w-5 h-5" />
				</button>
			</div>
		</div>
	);
}
