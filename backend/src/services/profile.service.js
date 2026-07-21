class ProfileService {
  constructor(userRepository, categoryRepository) {
    this.userRepository = userRepository;
    this.categoryRepository = categoryRepository;
  }

  async getProfile(userId) {
    const profile = await this.userRepository.getProfileByUserId(userId);
    if (!profile) {
      const err = new Error('Không tìm thấy hồ sơ cá nhân');
      err.statusCode = 404;
      throw err;
    }

    // Deserialize skills string to array
    let skillsArray = [];
    if (profile.skills) {
      try {
        skillsArray = JSON.parse(profile.skills);
      } catch (e) {
        skillsArray = [];
      }
    }

    return {
      ...profile,
      skills: skillsArray
    };
  }

  async updateProfile(userId, data) {
    // 1. Check duplicate MSSV if provided
    if (data.mssv) {
      const existingProfile = await this.userRepository.findByMssv(data.mssv);
      if (existingProfile && existingProfile.userId !== userId) {
        const err = new Error('MSSV đã tồn tại trong hệ thống');
        err.statusCode = 400;
        throw err;
      }
    }

    // 2. Validate major_id (must exist and be of type MAJOR)
    if (data.major_id) {
      const category = await this.categoryRepository.findById(data.major_id);
      if (!category || category.type !== 'MAJOR') {
        const err = new Error('Chuyên ngành chọn không hợp lệ');
        err.statusCode = 400;
        throw err;
      }
    }

    // 3. Validate skills array (each ID must exist and be of type SKILL)
    let skillsString = undefined;
    if (data.skills !== undefined) {
      if (data.skills === null) {
        skillsString = null;
      } else {
        const categories = await this.categoryRepository.findByIds(data.skills);
        const invalidSkill = categories.some(c => c.type !== 'SKILL');
        if (invalidSkill || categories.length !== data.skills.length) {
          const err = new Error('Danh sách kỹ năng chọn không hợp lệ');
          err.statusCode = 400;
          throw err;
        }
        skillsString = JSON.stringify(data.skills);
      }
    }

    // 4. Perform update
    const updateData = {
      bio: data.bio !== undefined ? data.bio : undefined,
      mssv: data.mssv !== undefined ? data.mssv : undefined,
      avatar: data.avatar !== undefined ? data.avatar : undefined,
      phone: data.phone !== undefined ? data.phone : undefined,
      major_id: data.major_id !== undefined ? data.major_id : undefined,
      skills: skillsString
    };

    // Clean undefined fields to avoid Prisma errors
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const updatedProfile = await this.userRepository.updateProfile(userId, updateData);

    // Deserialize skills string to array
    let skillsArray = [];
    if (updatedProfile.skills) {
      try {
        skillsArray = JSON.parse(updatedProfile.skills);
      } catch (e) {
        skillsArray = [];
      }
    }

    return {
      ...updatedProfile,
      skills: skillsArray
    };
  }
}

module.exports = ProfileService;
