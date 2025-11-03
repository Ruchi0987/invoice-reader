
import React, { useState, useCallback } from 'react';
import { analyzeInvoice } from '../services/geminiService';
import { ExtractedInvoiceData, LineItem } from '../types';
import Spinner from './ui/Spinner';

const InvoiceAnalyzer: React.FC = () => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [extractedData, setExtractedData] = useState<ExtractedInvoiceData | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setExtractedData(null);
            setError(null);
        }
    }, []);

    const handleAnalyzeClick = useCallback(async () => {
        if (!imageFile) {
            setError("Please upload an invoice image first.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setExtractedData(null);
        try {
            const data = await analyzeInvoice(imageFile);
            setExtractedData(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    }, [imageFile]);

    const DataCard: React.FC<{ title: string; value: string | number; explanation: string }> = ({ title, value, explanation }) => (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
            <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{value}</p>
            <p className="mt-2 text-xs text-gray-600 dark:text-gray-300 italic">{explanation}</p>
        </div>
    );
    
    return (
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column: Upload & Preview */}
            <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Upload Invoice</h2>
                    <div className="flex items-center justify-center w-full">
                        <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-bray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-600">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <svg className="w-8 h-8 mb-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/></svg>
                                <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG, or WEBP</p>
                            </div>
                            <input id="dropzone-file" type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
                        </label>
                    </div>
                    {previewUrl && (
                        <div className="mt-6">
                            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Image Preview</h3>
                            <img src={previewUrl} alt="Invoice Preview" className="w-full h-auto rounded-lg shadow-md" />
                        </div>
                    )}
                    <button onClick={handleAnalyzeClick} disabled={!imageFile || isLoading} className="mt-6 w-full inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed">
                        {isLoading ? <Spinner /> : 'Analyze Invoice'}
                    </button>
                </div>
            </div>

            {/* Right Column: Results */}
            <div className="space-y-6">
                {isLoading && (
                    <div className="flex flex-col items-center justify-center h-full bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                        <Spinner size="lg"/>
                        <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">Analyzing invoice... please wait.</p>
                    </div>
                )}
                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">{error}</div>}
                {extractedData && (
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg space-y-6">
                        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Extracted Information</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <DataCard title="Vendor" value={extractedData.vendor_name.value} explanation={extractedData.vendor_name.explanation} />
                            <DataCard title="Invoice Number" value={extractedData.invoice_number.value} explanation={extractedData.invoice_number.explanation} />
                            <DataCard title="Invoice Date" value={extractedData.invoice_date.value} explanation={extractedData.invoice_date.explanation} />
                            <DataCard title="Total Amount" value={`$${extractedData.total_amount.value.toFixed(2)}`} explanation={extractedData.total_amount.explanation} />
                        </div>
                        <div>
                             <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Line Items</h3>
                             <p className="mt-1 text-xs text-gray-600 dark:text-gray-300 italic">{extractedData.line_items.explanation}</p>
                             <div className="mt-4 overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Description</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Qty</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Unit Price</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {extractedData.line_items.value.map((item: LineItem, index: number) => (
                                            <tr key={index}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{item.description}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{item.quantity}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">${item.unit_price.toFixed(2)}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">${item.total_price.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InvoiceAnalyzer;
