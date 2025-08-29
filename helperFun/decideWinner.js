function decideWinner(aMove, bMove, aId, bId) {
    if (!aMove || !bMove) return null;
    if (aMove === bMove) return 'draw'; // الآن تعطي draw عند التعادل

    const wins = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
    return wins[aMove] === bMove ? aId : bId;
}

module.exports = decideWinner;