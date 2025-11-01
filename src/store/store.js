import { writable } from 'svelte/store';

export const tileCount = writable({});

export const priceTable =  writable({});

export const bonusTable = writable({});

export const players = writable([
    {name: '', id: 'player0' },
    {name: '', id: 'player1' },
    {name: '', id: 'player2' },
    {name: '', id: 'player3' },
    {name: '', id: 'player4' },
    {name: '', id: 'player5' }
]);

export const chains = writable([
    { key: 'continental', tier: 'lux' },
    { key: 'imperial', tier: 'lux' },
    { key: 'american', tier: 'mid' },
    { key: 'festival', tier: 'mid' },
    { key: 'worldwide', tier: 'mid' },
    { key: 'luxor', tier: 'budget'},
    { key: 'tower', tier: 'budget' }
]);

export const rulesGridOpen = writable(false);