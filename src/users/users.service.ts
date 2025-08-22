import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Firestore } from '@google-cloud/firestore';

@Injectable()
export class UsersService {
  constructor(@Inject('Firestore') private readonly firestore: Firestore) {}

  private collectionName = 'testCollection';

  async findAll() {
    const snapshot = await this.firestore.collection(this.collectionName).get();
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  }

  async findOne(id: string) {
    const doc = await this.firestore
      .collection(this.collectionName)
      .doc(id)
      .get();
    if (!doc.exists) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return { id: doc.id, ...doc.data() };
  }

  async create(user: any) {
    const ref = this.firestore.collection(this.collectionName).doc();
    await ref.set(user);
    return { id: ref.id, ...user };
  }

  async update(id: string, data: any) {
    const docRef = this.firestore.collection(this.collectionName).doc(id);
    const doc = await docRef.get();
    if (!doc.exists) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    await docRef.update(data);
    return { id, ...data };
  }

  async delete(id: string) {
    const docRef = this.firestore.collection(this.collectionName).doc(id);
    const doc = await docRef.get();
    if (!doc.exists) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    await docRef.delete();
    return { message: `User with id ${id} deleted` };
  }
}
