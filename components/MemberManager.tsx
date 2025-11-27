
import React, { useState } from 'react';
import { Member, MemberGroup } from '../types';
import { PlusIcon, XMarkIcon, UserGroupIcon, TrashIcon } from '@heroicons/react/24/outline';

interface Props {
  members: Member[];
  setMembers: React.Dispatch<React.SetStateAction<Member[]>>;
  groups: MemberGroup[];
  setGroups: React.Dispatch<React.SetStateAction<MemberGroup[]>>;
}

const MemberManager: React.FC<Props> = ({ members, setMembers, groups, setGroups }) => {
  const [newName, setNewName] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Batch & Group State
  const [batchCount, setBatchCount] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedForGroup, setSelectedForGroup] = useState<Set<string>>(new Set());

  const addMember = () => {
    if (!newName.trim()) return;
    const newMember: Member = { id: crypto.randomUUID(), name: newName.trim(), isSettled: false };
    setMembers([...members, newMember]);
    setNewName('');
  };

  const batchAddMembers = () => {
    const count = parseInt(batchCount);
    if (isNaN(count) || count <= 0) return;
    const newMembers: Member[] = [];
    const currentCount = members.length;
    for (let i = 1; i <= count; i++) {
        newMembers.push({ id: crypto.randomUUID(), name: `成員 ${currentCount + i}`, isSettled: false });
    }
    setMembers([...members, ...newMembers]);
    setBatchCount('');
    setIsExpanded(false);
  };

  const removeMember = (id: string) => {
      // Direct remove
      setMembers(members.filter(m => m.id !== id));
      setGroups(groups.map(g => ({ ...g, memberIds: g.memberIds.filter(mid => mid !== id) })));
  };

  const saveGroup = () => {
      if (!newGroupName.trim() || selectedForGroup.size === 0) return;
      const newGroup: MemberGroup = {
          id: crypto.randomUUID(),
          name: newGroupName.trim(),
          memberIds: Array.from(selectedForGroup)
      };
      setGroups([...groups, newGroup]);
      setNewGroupName('');
      setSelectedForGroup(new Set());
  }

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-slate-800">成員管理</h2>
        <button onClick={() => setIsExpanded(!isExpanded)} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors">
            {isExpanded ? '收起工具' : '批次 / 群組'}
        </button>
      </div>
      
      {/* Simple Add Input */}
      <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addMember()}
            placeholder="輸入名字"
            className="flex-1 px-5 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-100 outline-none text-slate-800 placeholder-slate-400 font-medium"
          />
          <button
            onClick={addMember}
            className="bg-slate-900 hover:bg-black text-white px-5 py-3 rounded-2xl transition-all active:scale-95"
          >
            <PlusIcon className="w-6 h-6" />
          </button>
      </div>

      {/* Member Tags */}
      <div className="flex flex-wrap gap-2 mb-2">
        {members.length === 0 ? (
          <p className="text-slate-400 text-sm py-2">還沒有成員，請先新增。</p>
        ) : (
            members.map((member) => (
            <div key={member.id} className="group flex items-center gap-2 pl-4 pr-1 py-1.5 bg-white border border-slate-200 rounded-full text-slate-700 font-bold shadow-sm">
                <span>{member.name}</span>
                <button
                    onClick={() => removeMember(member.id)}
                    className="p-1 rounded-full text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors"
                >
                <XMarkIcon className="w-4 h-4" />
                </button>
            </div>
            ))
        )}
      </div>

      {/* Groups Display */}
      {groups.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-50">
             {groups.map(group => (
                 <div key={group.id} className="flex items-center gap-2 pl-3 pr-2 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-lg">
                     <UserGroupIcon className="w-3 h-3" />
                     <span>{group.name}</span>
                     <button onClick={() => setGroups(groups.filter(g => g.id !== group.id))} className="hover:text-indigo-800">
                         <XMarkIcon className="w-3 h-3" />
                     </button>
                 </div>
             ))}
          </div>
      )}

      {/* Advanced Tools */}
      {isExpanded && (
          <div className="mt-6 p-5 bg-slate-50 rounded-2xl space-y-6 animate-fade-in border border-slate-100">
              <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase mb-2">批次產生</h3>
                  <div className="flex gap-2">
                      <input type="number" value={batchCount} onChange={(e) => setBatchCount(e.target.value)} placeholder="人數" className="w-24 px-3 py-2 rounded-xl text-sm border-none focus:ring-2 focus:ring-indigo-100" />
                      <button onClick={batchAddMembers} className="text-sm bg-white px-4 py-2 rounded-xl font-bold text-slate-600 shadow-sm border border-slate-200">產生</button>
                  </div>
              </div>

              <div>
                 <h3 className="text-xs font-bold text-slate-400 uppercase mb-2">建立常用群組</h3>
                 <div className="flex gap-2 mb-3">
                    <input type="text" value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} placeholder="群組名稱 (如: 喝酒組)" className="flex-1 px-3 py-2 rounded-xl text-sm border-none focus:ring-2 focus:ring-indigo-100" />
                    <button onClick={saveGroup} className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold shadow-sm shadow-indigo-200">儲存</button>
                 </div>
                 <div className="flex flex-wrap gap-1">
                    {members.map(m => (
                        <button
                            key={m.id}
                            onClick={() => {
                                const newSet = new Set(selectedForGroup);
                                if (newSet.has(m.id)) newSet.delete(m.id); else newSet.add(m.id);
                                setSelectedForGroup(newSet);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedForGroup.has(m.id) ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-500 border border-slate-200'}`}
                        >
                            {m.name}
                        </button>
                    ))}
                 </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default MemberManager;
