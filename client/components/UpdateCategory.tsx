'use client';

import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import Loader from '@/components/Loader';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { useToast } from '@/components/ToastProvider';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { MdOutlineEdit } from "react-icons/md";
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';

interface Category {
	name: string;
	description: string;
	imageUrl: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function UpdateCategory() {
	const { data: session } = useSession();
	const token = session?.user?.expressToken;

	const { show } = useToast();
	const router = useRouter();
	const { categoryId } = useParams<{ categoryId: string }>();

	const [category, setCategory] = useState<Category>({
		name: '',
		description: '',
		imageUrl: '',
	});

	const [selectedFile, setSelectedFile] = useState<string | null>(null);
	const [uploadedFile, setUploadedFile] = useState<File | null>(null);

	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);

	useEffect(() => {
		const fetchCategory = async () => {
			try {
				const res = await fetch(`${API_URL}/api/categories/${categoryId}`);
				const result = await res.json();

				if (!result.success) {
					show({
						type: 'error',
						message: result.message || 'Failed to load category',
					});
					return;
				}

				setCategory(result.data);
				setSelectedFile(result.data.imageUrl);
			} catch (error) {
				show({
					type: 'error',
					message: error instanceof Error ? error.message : 'Something went wrong',
				});
			} finally {
				setLoading(false);
			}
		};

		void fetchCategory();
	}, [categoryId, show]);

	const handleChange =
		(field: keyof Category) =>
		(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
			setCategory((prev) => ({
				...prev,
				[field]: e.target.value,
			}));
		};

	const uploadImage = async () => {
		if (!uploadedFile) return category.imageUrl;

		const formData = new FormData();
		formData.append('file', uploadedFile);
		formData.append('folder', 'categories');

		const res = await fetch(`${API_URL}/api/upload`, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
			},
			body: formData,
		});

		const result = await res.json();

		if (!result.success) {
			throw new Error(result.message || 'Image upload failed');
		}

		return result.data.url;
	};

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setSubmitting(true);

		try {
			const imageUrl = await uploadImage();

			const res = await fetch(
				`${API_URL}/api/categories/update-category/${categoryId}`,
				{
					method: 'PUT',
					headers: {
						Authorization: `Bearer ${token}`,
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						...category,
						imageUrl,
					}),
				}
			);

			const result = await res.json();

			if (!result.success) {
				show({
					type: 'error',
					message: result.message || 'Update failed',
				});
				return;
			}

			show({
				type: 'success',
				message: 'Category updated!',
			});

			router.replace('/admin-controls/categories');
		} catch (error) {
			show({
				type: 'error',
				message: error instanceof Error ? error.message : 'Something went wrong',
			});
		} finally {
			setSubmitting(false);
		}
	};

	if (loading) {
		return <Loader label="Loading category..." />;
	}

	return (
		<div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
			<div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-100">
				<div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50">
					<MdOutlineEdit className="text-blue-600 text-sm font-bold" />
				</div>

				<h2 className="text-lg font-bold text-gray-900">
					Update Category
				</h2>
			</div>

			<form onSubmit={handleSubmit} className="space-y-5">
				<Input
					label="Name"
					type="text"
					name="name"
					placeholder="Category Name"
					required
					value={category.name}
					onChange={handleChange('name')}
				/>

				<Textarea
					label="Description"
					name="description"
					placeholder="Describe this category"
					required
					rows={4}
					value={category.description}
					onChange={handleChange('description')}
				/>

				<FileInput
					name="imageUrl"
					label="Category Image"
					selectedFile={selectedFile}
					setSelectedFile={setSelectedFile}
					onFileSelect={setUploadedFile}
				/>

				<div className="flex justify-end pt-2">
					<SubmitButton
						label="Save Changes"
						pending={submitting}
						pendingLabel="Saving..."
					/>
				</div>
			</form>
		</div>
	);
}