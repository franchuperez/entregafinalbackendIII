const chai = require('chai');
const chaiHttp = require('chai-http');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../src/app');
const User = require('../src/models/User');
const Pet = require('../src/models/Pet');
const Adoption = require('../src/models/Adoption');

chai.use(chaiHttp);
const { expect } = chai;

let mongoServer;
let testUser;
let testPet;
let testAdoption;

// ─── Setup ────────────────────────────────────────────────────────────────────

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Pet.deleteMany({});
  await Adoption.deleteMany({});

  testUser = await User.create({
    first_name: 'Test',
    last_name: 'User',
    email: 'test@test.com',
    password: 'hashedpass',
    role: 'user',
    pets: []
  });

  testPet = await Pet.create({
    name: 'Firulais',
    species: 'dog',
    breed: 'Labrador',
    age: 3,
    adopted: false
  });
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Adoption Router - Tests Funcionales', () => {

  // GET /api/adoptions
  describe('GET /api/adoptions', () => {
    it('debe retornar un array vacío cuando no hay adopciones', async () => {
      const res = await chai.request(app).get('/api/adoptions');

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('status', 'success');
      expect(res.body).to.have.property('results', 0);
      expect(res.body.data).to.be.an('array').that.is.empty;
    });

    it('debe retornar todas las adopciones existentes', async () => {
      // Crear una adopción directamente en la BD
      await Adoption.create({ owner: testUser._id, pet: testPet._id });

      const res = await chai.request(app).get('/api/adoptions');

      expect(res).to.have.status(200);
      expect(res.body.status).to.equal('success');
      expect(res.body.results).to.equal(1);
      expect(res.body.data).to.be.an('array').with.lengthOf(1);
    });

    it('debe retornar adopciones con datos populados de owner y pet', async () => {
      await Adoption.create({ owner: testUser._id, pet: testPet._id });

      const res = await chai.request(app).get('/api/adoptions');

      expect(res).to.have.status(200);
      const adoption = res.body.data[0];
      expect(adoption.owner).to.be.an('object');
      expect(adoption.pet).to.be.an('object');
      expect(adoption.owner.email).to.equal('test@test.com');
      expect(adoption.pet.name).to.equal('Firulais');
    });
  });

  // GET /api/adoptions/:aid
  describe('GET /api/adoptions/:aid', () => {
    it('debe retornar una adopción por ID válido', async () => {
      const adoption = await Adoption.create({ owner: testUser._id, pet: testPet._id });

      const res = await chai.request(app).get(`/api/adoptions/${adoption._id}`);

      expect(res).to.have.status(200);
      expect(res.body.status).to.equal('success');
      expect(res.body.data).to.have.property('_id', adoption._id.toString());
    });

    it('debe retornar 404 si la adopción no existe', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const res = await chai.request(app).get(`/api/adoptions/${fakeId}`);

      expect(res).to.have.status(404);
      expect(res.body.status).to.equal('error');
      expect(res.body.message).to.equal('Adopción no encontrada');
    });

    it('debe retornar 500 si el ID tiene formato inválido', async () => {
      const res = await chai.request(app).get('/api/adoptions/id-invalido-123');

      expect(res).to.have.status(500);
      expect(res.body.status).to.equal('error');
    });
  });

  // POST /api/adoptions/:uid/:pid
  describe('POST /api/adoptions/:uid/:pid', () => {
    it('debe crear una adopción correctamente', async () => {
      const res = await chai.request(app)
        .post(`/api/adoptions/${testUser._id}/${testPet._id}`);

      expect(res).to.have.status(201);
      expect(res.body.status).to.equal('success');
      expect(res.body.message).to.equal('Adopción realizada correctamente');
      expect(res.body.data).to.have.property('_id');
    });

    it('debe marcar la mascota como adoptada tras la adopción', async () => {
      await chai.request(app)
        .post(`/api/adoptions/${testUser._id}/${testPet._id}`);

      const updatedPet = await Pet.findById(testPet._id);
      expect(updatedPet.adopted).to.be.true;
      expect(updatedPet.owner.toString()).to.equal(testUser._id.toString());
    });

    it('debe agregar la mascota al array pets del usuario', async () => {
      await chai.request(app)
        .post(`/api/adoptions/${testUser._id}/${testPet._id}`);

      const updatedUser = await User.findById(testUser._id);
      expect(updatedUser.pets).to.include(testPet._id);
    });

    it('debe retornar 404 si el usuario no existe', async () => {
      const fakeUserId = new mongoose.Types.ObjectId();

      const res = await chai.request(app)
        .post(`/api/adoptions/${fakeUserId}/${testPet._id}`);

      expect(res).to.have.status(404);
      expect(res.body.status).to.equal('error');
      expect(res.body.message).to.include('Usuario no encontrado');
    });

    it('debe retornar 404 si la mascota no existe', async () => {
      const fakePetId = new mongoose.Types.ObjectId();

      const res = await chai.request(app)
        .post(`/api/adoptions/${testUser._id}/${fakePetId}`);

      expect(res).to.have.status(404);
      expect(res.body.status).to.equal('error');
      expect(res.body.message).to.include('Mascota no encontrada');
    });

    it('debe retornar 400 si la mascota ya fue adoptada', async () => {
      // Primera adopción
      await chai.request(app)
        .post(`/api/adoptions/${testUser._id}/${testPet._id}`);

      // Segundo usuario
      const anotherUser = await User.create({
        first_name: 'Otro',
        last_name: 'Usuario',
        email: 'otro@test.com',
        password: 'hashedpass',
        role: 'user',
        pets: []
      });

      // Intentar adoptar la misma mascota
      const res = await chai.request(app)
        .post(`/api/adoptions/${anotherUser._id}/${testPet._id}`);

      expect(res).to.have.status(400);
      expect(res.body.status).to.equal('error');
      expect(res.body.message).to.include('ya fue adoptada');
    });
  });
});
