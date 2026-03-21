const Adoption = require('../models/Adoption');
const User = require('../models/User');
const Pet = require('../models/Pet');

class AdoptionService {
  async getAll() {
    try {
      return await Adoption.find().populate('owner').populate('pet');
    } catch (error) {
      throw new Error(`Error al obtener adopciones: ${error.message}`);
    }
  }

  async getById(id) {
    try {
      return await Adoption.findById(id).populate('owner').populate('pet');
    } catch (error) {
      throw new Error(`Error al obtener adopción: ${error.message}`);
    }
  }

  async create(ownerId, petId) {
    try {
      const owner = await User.findById(ownerId);
      if (!owner) throw new Error('Usuario no encontrado');

      const pet = await Pet.findById(petId);
      if (!pet) throw new Error('Mascota no encontrada');

      if (pet.adopted) throw new Error('La mascota ya fue adoptada');

      const adoption = new Adoption({ owner: ownerId, pet: petId });
      await adoption.save();

      // Actualizar mascota y usuario
      pet.adopted = true;
      pet.owner = ownerId;
      await pet.save();

      owner.pets.push(petId);
      await owner.save();

      return adoption;
    } catch (error) {
      throw new Error(`Error al crear adopción: ${error.message}`);
    }
  }
}

module.exports = new AdoptionService();
