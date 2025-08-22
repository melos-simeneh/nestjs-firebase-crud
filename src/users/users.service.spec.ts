import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';

const mockFirestore = {
  collection: jest.fn().mockReturnThis(),
  doc: jest.fn().mockReturnThis(),
  get: jest.fn(),
  set: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: 'Firestore', useValue: mockFirestore },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      const mockDocs = [
        { id: '123', data: () => ({ FirstName: 'John', LastName: 'Doe' }) },
      ];
      mockFirestore.get.mockResolvedValueOnce({ docs: mockDocs });

      const result = await service.findAll();
      expect(result).toEqual([
        { id: '123', FirstName: 'John', LastName: 'Doe' },
      ]);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      const mockDoc = {
        exists: true,
        id: '123',
        data: () => ({ FirstName: 'John' }),
      };
      mockFirestore.get.mockResolvedValueOnce(mockDoc);

      const result = await service.findOne('123');
      expect(result).toEqual({ id: '123', FirstName: 'John' });
    });

    it('should throw NotFoundException if user does not exist', async () => {
      const mockDoc = { exists: false };
      mockFirestore.get.mockResolvedValueOnce(mockDoc);

      await expect(service.findOne('999')).rejects.toThrow(
        'User with id 999 not found',
      );
    });
  });

  describe('create', () => {
    it('should create a new user', async () => {
      mockFirestore.set.mockResolvedValueOnce(undefined);
      mockFirestore.doc.mockReturnThis(); // ensure doc() works

      const result = await service.create({ FirstName: 'Jane' });
      expect(result).toHaveProperty('id');
      expect(result.FirstName).toBe('Jane');
    });
  });

  describe('update', () => {
    it('should update an existing user', async () => {
      const mockDoc = { exists: true };
      mockFirestore.get.mockResolvedValueOnce(mockDoc);
      mockFirestore.update.mockResolvedValueOnce(undefined);

      const result = await service.update('123', { FirstName: 'Updated' });
      expect(result).toEqual({ id: '123', FirstName: 'Updated' });
    });

    it('should throw NotFoundException if user does not exist', async () => {
      const mockDoc = { exists: false };
      mockFirestore.get.mockResolvedValueOnce(mockDoc);

      await expect(
        service.update('999', { FirstName: 'Updated' }),
      ).rejects.toThrow('User with id 999 not found');
    });
  });

  describe('delete', () => {
    it('should delete an existing user', async () => {
      const mockDoc = { exists: true };
      mockFirestore.get.mockResolvedValueOnce(mockDoc);
      mockFirestore.delete.mockResolvedValueOnce(undefined);

      const result = await service.delete('123');
      expect(result).toEqual({ message: 'User with id 123 deleted' });
    });

    it('should throw NotFoundException if user does not exist', async () => {
      const mockDoc = { exists: false };
      mockFirestore.get.mockResolvedValueOnce(mockDoc);

      await expect(service.delete('999')).rejects.toThrow(
        'User with id 999 not found',
      );
    });
  });
});
