import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import { User, Mail, Phone, BookOpen, CheckSquare, Save, Sparkles, Award, ShieldCheck } from 'lucide-react';

export default function MenteeProfile() {
  const { user, showToast, updateUserProfileState } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mssv, setMssv] = useState('');
  const [bio, setBio] = useState('');
  const [selectedMajorId, setSelectedMajorId] = useState('');
  const [selectedSkillIds, setSelectedSkillIds] = useState([]);

  // Option lists from server
  const [majors, setMajors] = useState([]);
  const [skills, setSkills] = useState([]);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const res = await userAPI.getProfile();
      const { user: userData, categories } = res.data;

      setFullName(userData.email?.split('@')[0] || 'Sinh viên Mentee');
      setEmail(userData.email || '');

      setMajors(categories.majors || []);
      setSkills(categories.skills || []);

      if (userData.mentorProfile) {
        setBio(userData.mentorProfile.bio || '');
        setMssv(userData.mentorProfile.mssv || '');
        if (userData.mentorProfile.majorId) {
          setSelectedMajorId(userData.mentorProfile.majorId.toString());
        }
        if (userData.mentorProfile.skills) {
          setSelectedSkillIds(userData.mentorProfile.skills.map(s => s.id));
        }
      }
    } catch (err) {
      showToast('Không thể tải dữ liệu hồ sơ. Vui lòng thử lại.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSkillToggle = (skillId) => {
    setSelectedSkillIds(prev =>
      prev.includes(skillId) ? prev.filter(id => id !== skillId) : [...prev, skillId]
    );
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userAPI.updateProfile({
        bio,
        mssv,
        majorId: selectedMajorId ? parseInt(selectedMajorId, 10) : null,
        skillIds: selectedSkillIds
      });

      updateUserProfileState({
        profile: res.data.profile
      });

      showToast('Cập nhật hồ sơ Mentee thành công!', 'success');
    } catch (err) {
      showToast(err.message || 'Cập nhật hồ sơ thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 text-sm font-semibold">Đang tải hồ sơ Mentee...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-blue-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl mb-8 relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-indigo-500 to-blue-400 text-white font-extrabold text-3xl flex items-center justify-center shadow-lg shadow-indigo-500/40 border-2 border-white/20">
            {email ? email.charAt(0).toUpperCase() : 'M'}
          </div>
          <div className="text-center sm:text-left space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              Hồ sơ Sinh viên (Mentee)
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">{fullName}</h1>
            <p className="text-indigo-200 text-sm">{email}</p>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="space-y-8">
        {/* Card 1: Personal Info */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-600" />
            Thông tin cá nhân
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Họ và tên
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none font-semibold text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Mã sinh viên (MSSV)
              </label>
              <input
                type="text"
                value={mssv}
                onChange={(e) => setMssv(e.target.value)}
                placeholder="Ví dụ: 21010001"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none font-semibold text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Email sinh viên (Cố định)
              </label>
              <input
                type="email"
                disabled
                value={email}
                className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-2xl text-slate-500 font-medium cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Chuyên ngành đào tạo (Dropdown)
              </label>
              <select
                value={selectedMajorId}
                onChange={(e) => setSelectedMajorId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none font-semibold text-slate-800 cursor-pointer"
              >
                <option value="">-- Chọn chuyên ngành --</option>
                {majors.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Giới thiệu bản thân & Mục tiêu học tập
            </label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Nêu ngắn gọn về định hướng đồ án, điểm mạnh và mong muốn tìm Mentor hỗ trợ..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none font-medium text-slate-800"
            />
          </div>
        </div>

        {/* Card 2: Skills Checkboxes */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
          <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-indigo-600" />
            Kỹ năng & Môn học cần Mentor hỗ trợ (Checkbox)
          </h3>
          <p className="text-slate-500 text-sm mb-6">
            Tích chọn các kỹ năng chuyên môn bạn muốn tìm Mentor hướng dẫn:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {skills.map(skill => {
              const isChecked = selectedSkillIds.includes(skill.id);
              return (
                <label
                  key={skill.id}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                    isChecked
                      ? 'border-indigo-600 bg-indigo-50/80 text-indigo-900 font-bold shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700 font-medium'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleSkillToggle(skill.id)}
                    className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 focus:ring-indigo-500 cursor-pointer"
                  />
                  <span className="text-sm">{skill.name}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="py-4 px-8 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 active:from-indigo-800 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center gap-2.5 disabled:opacity-50 cursor-pointer text-base"
          >
            {saving ? (
              <span className="inline-block animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Lưu hồ sơ Mentee
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
