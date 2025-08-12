import { Router } from 'express';
import { generaPet, generaUser } from '../mocks/fakerMocks.js';
import userModel from '../dao/models/User.js';
import petModel from '../dao/models/Pet.js';

const router = Router();

router.get('/mockingusers', async (req, res) => {
    let qty = Number(req.query.qty) || 1;

    if (qty < 0) {
        return res.status(400).json({ error: "Cantidad debe ser positiva" });
    }

    try {
        let users = [];
        for (let i = 0; i < qty; i++) {
            users.push(await generaUser());
        }

        return res.status(200).json({ users });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Error generando usuarios" });
    }
});

router.post('/generateData', async (req, res) => {
    try {
        let userCount = Number(req.query.user) || 1;
        let petCount = Number(req.query.pet) || 1;

        if (userCount < 0 || petCount < 0) {
            return res.status(400).json({ error: "Cantidad debe de ser positiva" });
        }

        let users = [];
        for (let i = 0; i < userCount; i++) {
            users.push(await generaUser());
        }

        const savedUsers = await userModel.insertMany(users);
        console.log(savedUsers)

        let pets = [];
        for (let i = 0; i < petCount; i++) {
            let newPet = generaPet().pet;

            if (newPet.adopted) {
                const randomUser = savedUsers[Math.floor(Math.random() * savedUsers.length)];
                newPet.owner = randomUser._id;
            }

            pets.push(newPet);
        }

        const savedPets = await petModel.insertMany(pets);

        return res.status(201).json({
            message: 'Operacion exitosa',
            users: savedUsers,
            pets: savedPets
        });

    } catch (error) {
        return res.status(500).json({ error: "Internal Server Error." });
    }
});

export default router;