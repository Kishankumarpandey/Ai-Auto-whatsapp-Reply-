import React, { useState } from 'react';
import { Users, UserPlus, Edit2, Trash2, Save, X, Star } from 'lucide-react';
import { ContactProfile } from '../types';

interface ContactManagerProps {
  contacts: ContactProfile[];
  onContactsChange: (contacts: ContactProfile[]) => void;
}

const ContactManager: React.FC<ContactManagerProps> = ({ contacts, onContactsChange }) => {
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ContactProfile>>({});

  const handleAddNew = () => {
    const newContact: ContactProfile = {
      id: Date.now().toString(),
      name: 'New Contact',
      relationship: 'Friend',
      tone: 'Casual',
      pronouns: '',
      customInstructions: '',
      learningExamples: [],
      memorySummary: '',
      isVip: false
    };
    onContactsChange([...contacts, newContact]);
    setIsEditing(newContact.id);
    setEditForm(newContact);
  };

  const handleSave = () => {
    if (!editForm.id) return;
    const updatedContacts = contacts.map(c => c.id === editForm.id ? { ...c, ...editForm } as ContactProfile : c);
    onContactsChange(updatedContacts);
    setIsEditing(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this contact persona?')) {
      onContactsChange(contacts.filter(c => c.id !== id));
      if (isEditing === id) setIsEditing(null);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col h-[700px]">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Contact Personas</h2>
          <p className="text-xs text-gray-500">Define how the AI should behave for specific people.</p>
        </div>
        <button onClick={handleAddNew} className="flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors">
          <UserPlus className="w-4 h-4" />
          <span>Add Contact</span>
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* List */}
        <div className="w-1/3 border-r border-gray-100 overflow-y-auto">
          {contacts.map(contact => (
            <div 
              key={contact.id} 
              onClick={() => { setIsEditing(contact.id); setEditForm(contact); }}
              className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${isEditing === contact.id ? 'bg-emerald-50 border-emerald-200' : ''}`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-800 flex items-center">
                      {contact.name}
                      {contact.isVip && <Star className="w-3 h-3 text-yellow-500 fill-current ml-1" />}
                  </h3>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full mt-1 inline-block">
                    {contact.relationship}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {contacts.length === 0 && (
            <div className="p-8 text-center text-gray-400 text-sm">
              No contacts added yet.
            </div>
          )}
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50">
          {isEditing && editForm ? (
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Name</label>
                  <input 
                    type="text" 
                    value={editForm.name} 
                    onChange={e => setEditForm({...editForm, name: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                <div>
                    {/* VIP TOGGLE */}
                   <label className="block text-xs font-semibold text-gray-600 mb-1">Priority Status</label>
                   <button 
                    onClick={() => setEditForm({...editForm, isVip: !editForm.isVip})}
                    className={`w-full p-2 border rounded-md flex items-center justify-center space-x-2 transition-colors ${editForm.isVip ? 'bg-yellow-50 border-yellow-400 text-yellow-700' : 'bg-white border-gray-300 text-gray-500'}`}
                   >
                       <Star className={`w-4 h-4 ${editForm.isVip ? 'fill-current' : ''}`} />
                       <span>{editForm.isVip ? 'VIP Contact (Instant Reply)' : 'Standard Contact'}</span>
                   </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Relationship</label>
                  <select 
                    value={editForm.relationship} 
                    onChange={e => setEditForm({...editForm, relationship: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="Friend">Friend</option>
                    <option value="Best Friend">Best Friend</option>
                    <option value="Girlfriend/Boyfriend">Girlfriend/Boyfriend</option>
                    <option value="Mother">Mother</option>
                    <option value="Father">Father</option>
                    <option value="Colleague">Colleague</option>
                    <option value="Boss">Boss</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Target Tone</label>
                  <select 
                    value={editForm.tone} 
                    onChange={e => setEditForm({...editForm, tone: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="Casual">Casual / Hinglish</option>
                    <option value="Formal">Formal / Professional</option>
                    <option value="Romantic">Romantic / Soft</option>
                    <option value="Funny">Funny / Witty</option>
                    <option value="Respectful">Respectful (Aap/Ji)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Custom Instructions (Specifics)</label>
                <textarea 
                  value={editForm.customInstructions} 
                  onChange={e => setEditForm({...editForm, customInstructions: e.target.value})}
                  className="w-full h-24 p-2 border border-gray-300 rounded-md focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  placeholder="e.g., Don't use slang with her. Always ask about her health."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2 flex justify-between">
                  <span>Learning Examples (Few-Shot)</span>
                  <span className="text-emerald-600">{editForm.learningExamples?.length || 0} examples</span>
                </label>
                <div className="bg-white border border-gray-200 rounded-md p-3 max-h-40 overflow-y-auto">
                    {editForm.learningExamples?.length === 0 && <p className="text-xs text-gray-400 italic">Edit replies in the Simulator to add examples here automatically.</p>}
                    {editForm.learningExamples?.map((ex, idx) => (
                        <div key={idx} className="text-xs mb-2 pb-2 border-b border-gray-100 last:border-0">
                            <span className="font-bold text-gray-500">In:</span> {ex.input} <br/>
                            <span className="font-bold text-emerald-600">Out:</span> {ex.output}
                        </div>
                    ))}
                </div>
              </div>

              <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
                <button onClick={handleSave} className="flex-1 bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 flex justify-center items-center space-x-2">
                  <Save className="w-4 h-4" /> <span>Save Profile</span>
                </button>
                <button onClick={() => handleDelete(editForm.id!)} className="px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
             <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <Users className="w-12 h-12 mb-3 opacity-10" />
                <p>Select a contact to edit their persona</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactManager;