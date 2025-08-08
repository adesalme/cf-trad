'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ProjectData, TranslationKey } from '../../../types/project';

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [projectData, setProjectData] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [showAddKeyModal, setShowAddKeyModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [importFile, setImportFile] = useState<File | null>(null);
  const [newKey, setNewKey] = useState({ key: '', sourceValue: '' });

  useEffect(() => {
    if (projectId) {
      fetchProjectData();
    }
  }, [projectId]);

  const fetchProjectData = async () => {
    try {
      const response = await fetch(
        `http://localhost:3001/api/projects/${projectId}`
      );
      const data = await response.json();
      if (data.error) {
        console.error('Error fetching project:', data.error);
        return;
      }
      setProjectData(data);
    } catch (error) {
      console.error('Error fetching project:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateTranslation = async (
    key: string,
    language: string,
    value: string
  ) => {
    try {
      const response = await fetch(
        `http://localhost:3001/api/projects/${projectId}/translations/${encodeURIComponent(
          key
        )}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ language, value }),
        }
      );

      if (response.ok) {
        const updatedData = await response.json();
        setProjectData(updatedData);
      }
    } catch (error) {
      console.error('Error updating translation:', error);
    }
  };

  const deleteTranslationKey = async (key: string) => {
    if (!confirm('Are you sure you want to delete this translation key?'))
      return;

    try {
      const response = await fetch(
        `http://localhost:3001/api/projects/${projectId}/keys/${encodeURIComponent(
          key
        )}`,
        {
          method: 'DELETE',
        }
      );

      if (response.ok) {
        const updatedData = await response.json();
        setProjectData(updatedData);
      }
    } catch (error) {
      console.error('Error deleting translation key:', error);
    }
  };

  const addTranslationKey = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(
        `http://localhost:3001/api/projects/${projectId}/keys`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newKey),
        }
      );

      if (response.ok) {
        const updatedData = await response.json();
        setProjectData(updatedData);
        setShowAddKeyModal(false);
        setNewKey({ key: '', sourceValue: '' });
      }
    } catch (error) {
      console.error('Error adding translation key:', error);
    }
  };

  const importTranslations = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFile || !selectedLanguage) return;

    const formData = new FormData();
    formData.append('file', importFile);
    formData.append('language', selectedLanguage);

    try {
      const response = await fetch(
        `http://localhost:3001/api/projects/${projectId}/import`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (response.ok) {
        const updatedData = await response.json();
        setProjectData(updatedData);
        setShowImportModal(false);
        setImportFile(null);
        setSelectedLanguage('');
      }
    } catch (error) {
      console.error('Error importing translations:', error);
    }
  };

  const exportProject = async (language?: string) => {
    const url = language
      ? `http://localhost:3001/api/projects/${projectId}/export?language=${language}`
      : `http://localhost:3001/api/projects/${projectId}/export`;

    window.open(url, '_blank');
  };

  const filteredTranslations =
    projectData?.translations.filter(
      (tk) =>
        tk.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tk.sourceValue.toLowerCase().includes(searchTerm.toLowerCase()) ||
        Object.values(tk.translations).some((value) =>
          value.toLowerCase().includes(searchTerm.toLowerCase())
        )
    ) || [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading project...</p>
        </div>
      </div>
    );
  }

  if (!projectData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Project not found
          </h2>
          <button
            onClick={() => router.push('/')}
            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  const allLanguages = [
    projectData.project.sourceLanguage,
    ...projectData.project.targetLanguages,
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <button
              onClick={() => router.push('/')}
              className="text-primary-600 hover:text-primary-700 mb-2 flex items-center"
            >
              <svg
                className="h-5 w-5 mr-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to Projects
            </button>
            <h1 className="text-3xl font-bold text-gray-900">
              {projectData.project.name}
            </h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
              <span>
                Source:{' '}
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {projectData.project.sourceLanguage}
                </span>
              </span>
              <span>
                Targets:{' '}
                {projectData.project.targetLanguages.map((lang) => (
                  <span
                    key={lang}
                    className="bg-green-100 text-green-800 px-2 py-1 rounded ml-1"
                  >
                    {lang}
                  </span>
                ))}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowImportModal(true)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium"
            >
              Import
            </button>
            <button
              onClick={() => exportProject()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
            >
              Export All
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Completion Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {allLanguages.map((language) => (
              <div key={language} className="text-center">
                <div className="text-2xl font-bold text-primary-600">
                  {projectData.stats[language] || 0}%
                </div>
                <div className="text-sm text-gray-600">{language}</div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${projectData.stats[language] || 0}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search translations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <button
              onClick={() => setShowAddKeyModal(true)}
              className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium ml-4"
            >
              Add Key
            </button>
          </div>

          <div className="text-sm text-gray-600">
            {filteredTranslations.length} of {projectData.translations.length}{' '}
            translation keys
          </div>
        </div>

        {/* Translations Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Key
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {projectData.project.sourceLanguage} (Source)
                  </th>
                  {projectData.project.targetLanguages.map((language) => (
                    <th
                      key={language}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      {language}
                      <button
                        onClick={() => exportProject(language)}
                        className="ml-2 text-blue-600 hover:text-blue-700"
                        title={`Export ${language} translations`}
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                      </button>
                    </th>
                  ))}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTranslations.map((translation) => (
                  <tr key={translation.key} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {translation.key}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="text"
                        value={translation.sourceValue}
                        onChange={(e) =>
                          updateTranslation(
                            translation.key,
                            projectData.project.sourceLanguage,
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </td>
                    {projectData.project.targetLanguages.map((language) => (
                      <td
                        key={language}
                        className="px-6 py-4 whitespace-nowrap"
                      >
                        <input
                          type="text"
                          value={translation.translations[language] || ''}
                          onChange={(e) =>
                            updateTranslation(
                              translation.key,
                              language,
                              e.target.value
                            )
                          }
                          className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                            translation.isTranslated[language]
                              ? 'border-green-300 bg-green-50'
                              : 'border-gray-300'
                          }`}
                          placeholder="Not translated"
                        />
                      </td>
                    ))}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <button
                        onClick={() => deleteTranslationKey(translation.key)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Import Translations</h2>
            <form onSubmit={importTranslations} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Language
                </label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">Select language</option>
                  {allLanguages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  JSON File
                </label>
                <input
                  type="file"
                  accept=".json"
                  onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Import
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Key Modal */}
      {showAddKeyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Add Translation Key</h2>
            <form onSubmit={addTranslationKey} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Key
                </label>
                <input
                  type="text"
                  value={newKey.key}
                  onChange={(e) =>
                    setNewKey({ ...newKey, key: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Source Value ({projectData.project.sourceLanguage})
                </label>
                <input
                  type="text"
                  value={newKey.sourceValue}
                  onChange={(e) =>
                    setNewKey({ ...newKey, sourceValue: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddKeyModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

