/**
 * Сервис социальных взаимодействий: поиск пользователей, управление друзьями и заявками.
 */
import type { FriendRelation, PublicUser } from '../../src/shared/types';
import { socialRepository } from '../dal/socialRepository';
import { userRepository } from '../dal/userRepository';
import { ServiceError } from './authService';

export const socialService = {
  async listFriendsAndRequests(userId: number): Promise<FriendRelation[]> {
    return socialRepository.listRelations(userId);
  },

  async searchUsers(query: string, currentUserId: number): Promise<PublicUser[]> {
    return userRepository.searchLearners(query ?? '', currentUserId);
  },

  async sendFriendRequest(requesterId: number, targetUserId: number): Promise<void> {
    if (requesterId === targetUserId) {
      throw new ServiceError('Нельзя добавить в друзья самого себя');
    }
    const target = await userRepository.findById(targetUserId);
    if (!target || target.isBlocked) {
      throw new ServiceError('Пользователь не найден', 404);
    }
    const existing = await socialRepository.findBetween(requesterId, targetUserId);
    if (existing && existing.status === 'accepted') {
      throw new ServiceError('Пользователь уже находится в вашем списке друзей', 409);
    }
    if (existing && existing.status === 'pending') {
      throw new ServiceError('Заявка в друзья уже отправлена или ожидает ответа', 409);
    }
    await socialRepository.createRequest(requesterId, targetUserId);
  },

  async respondToRequest(
    friendshipId: number,
    currentUserId: number,
    accept: boolean
  ): Promise<void> {
    const ok = await socialRepository.respondRequest(
      friendshipId,
      currentUserId,
      accept ? 'accepted' : 'declined'
    );
    if (!ok) {
      throw new ServiceError('Заявка в друзья не найдена или уже обработана', 404);
    }
  },

  async removeFriend(friendshipId: number, currentUserId: number): Promise<void> {
    const ok = await socialRepository.removeRelation(friendshipId, currentUserId);
    if (!ok) {
      throw new ServiceError('Связь с пользователем не найдена', 404);
    }
  },
};
