import React, { useState } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

interface RichTextEditorProps {
	value: string;
	onChange: (value: string) => void;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange }) => {
	return (
		<div className="">
			<ReactQuill
				theme="snow"
				value={value}
				onChange={onChange}
				className=""
				modules={{
					toolbar: [
						['bold', 'italic', 'underline'],
						[{ list: 'ordered' }, { list: 'bullet' }],
						['link'],
					],
				}}
			/>
		</div>
	);
};

export default RichTextEditor;
