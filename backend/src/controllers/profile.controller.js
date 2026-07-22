const BaseController = require('./base.controller');
const { updateProfileSchema } = require('../validators/profile.validator');

class ProfileController extends BaseController {
  constructor(profileService) {
    super();
    this.profileService = profileService;
  }

  async getProfile(req, res) {
    try {
      const userId = req.user.id;
      const profile = await this.profileService.getProfile(userId);
      return this.handleSuccess(res, profile, 'Lấy thông tin hồ sơ thành công');
    } catch (error) {
      return this.handleError(error, res, 'getProfile');
    }
  }

  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const validatedInput = updateProfileSchema.parse(req.body);
      const profile = await this.profileService.updateProfile(userId, validatedInput);
      return this.handleSuccess(res, profile, 'Cập nhật hồ sơ cá nhân thành công');
    } catch (error) {
      return this.handleError(error, res, 'updateProfile');
    }
  }
}

module.exports = ProfileController;
