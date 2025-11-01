<script>
import { writable } from 'svelte/store';
import { 
    chains,
    rulesGridOpen, 
    tileCount, 
    priceTable, 
    bonusTable, 
    players 
} from 'store/store.js';

import RulesGrid from 'components/rules-grid.svelte';
import PriceTable from 'components/price-table.svelte';
import PlayerTable from 'components/player-table.svelte';

// TODO -- MAYBE USE THIS NUMBER INPUTTER  
// https://svelte.dev/repl/a73eaa408b804beb9f7a3457926f9829?version=3.31.2
// https://github.com/bohnacker/svelte-number-spinner

export const prerender = true

import _cloneDeep from 'lodash.clonedeep';

const locale = 'en-US';

const prices = [
    { min:  0, max:   1, value:    0, first:     0 },
    { min:  2, max:   2, value:  200, first:  2000 },
    { min:  3, max:   3, value:  300, first:  3000 },
    { min:  4, max:   4, value:  400, first:  4000 },
    { min:  5, max:   5, value:  500, first:  5000 },
    { min:  6, max:  10, value:  600, first:  6000 },
    { min: 11, max:  20, value:  700, first:  7000 },
    { min: 21, max:  30, value:  800, first:  8000 },
    { min: 31, max:  40, value:  900, first:  9000 },
    { min: 41, max: 999, value: 1000, first: 10000 },
];

let shareTracker = {};

const priceAdjust = (tier, price = 0) => price
    ? tier === 'budget' ? price : tier === 'mid' ? price + 100 : price + 200
    : 0;

const bonusAdjust = (tier, bonus = 0) => bonus
    ? tier === 'budget' ? bonus : tier === 'mid' ? bonus + 1000 : bonus + 2000
    : 0;

const getPrice = chain => {
    const tiles = $tileCount[chain.key] || 0;
    const price = prices.find(next => next.min <= tiles && next.max >= tiles);
    return priceAdjust(chain.tier, price && price.value);
};

const getBonus = chain => {
    const tiles = $tileCount[chain.key] || 0;
    const bonus = prices.find(next => next.min <= tiles && next.max >= tiles);
    return bonusAdjust(chain.tier, bonus && bonus.first);
};

const adjustPrices = () => {
    const priceTableUpdate = _cloneDeep($priceTable);
    const bonusTableUpdate = _cloneDeep($bonusTable);

    for (const chain of $chains) {
        priceTableUpdate[chain.key] = getPrice(chain).toLocaleString(locale);
        const bonus = getBonus(chain);
        bonusTableUpdate[chain.key] = {
            first: bonus.toLocaleString(locale),
            second: (bonus / 2).toLocaleString(locale)
        };
    }

    priceTable.set(priceTableUpdate);
    bonusTable.set(bonusTableUpdate);

    for (let i = 0; i < 6; i++) {
        computeTotal(i);
    }
};

const setTiles = key => e => { 
    const changed = e.detail !== $tileCount[key];
    if (!changed) { return; }

    const tileCountUpdate = _cloneDeep($tileCount);
    tileCountUpdate[key] = isNaN(e.detail) ? 0 : e.detail;
    tileCount.set(tileCountUpdate);
    adjustPrices();
}

const clearAllBonuses = () => {
    const playersUpdate = _cloneDeep($players);
    for (const player of playersUpdate) {
        for (const chain of $chains) {
            delete player[chain.key + '_bonus'];
            delete player[chain.key + '_firstBonus'];
            delete player[chain.key + '_secondBonus'];
        }
    }
    players.set(playersUpdate);
    adjustPrices();
};


const computeAllBonuses = (() => {

    const sortByShares = (A, B) => {
        if (A[1].shares > B[1].shares) { return 1;}
        if (A[1].shares < B[1].shares) { return -1;}
        return 1;
    };

    const determineFirstAward = (chainKey, sortedPlayers) => {
        const chain = $chains.find(chain => chain.key === chainKey);
        const award = getBonus(chain);
        let lastQty = 1;
        const participants = [];

        for (const [id, {shares}] of sortedPlayers) {
            if (shares >= lastQty) {
                lastQty = shares;
                participants.push(id);
            }
        }
        const bonus = Math.floor(award / (participants.length || 1));

        for (const [id, data] of sortedPlayers) {
            if (participants.includes(id)) {
                data.firstBonus = bonus;
            }
        }
        return participants;
    };

    const determineSecondAward = (chainKey, sortedPlayers, firstPlacers) => {
        const chain = $chains.find(chain => chain.key === chainKey);
        const award = getBonus(chain) / 2;
        let lastQty = 1;
        let participants = [];

        if (firstPlacers.length < 2) {
            const secondSort =  sortedPlayers.filter(([id]) => !firstPlacers.includes(id));
            for (const [id, {shares}] of secondSort) {
                if (shares >= lastQty) {
                    lastQty = shares;
                    participants.push(id);
                }
            }
        }

        if (!participants.length) { 
            participants = [...firstPlacers];
        }

        const bonus = Math.floor(award / (participants.length || 1));

        for (const [id, data] of sortedPlayers) {
            if (participants.includes(id)) {
                data.secondBonus = bonus;
            }
        }
        return participants;
    };

    const getBonusByPlayer = (chainKey, sortedPlayers, playersUpdate) => {
        for (const [id, shareData] of sortedPlayers) {

            const player = playersUpdate.find(next => next.id === id);
            if (shareData.firstBonus) {
                player[chainKey + '_firstBonus'] = shareData.firstBonus;
            }
            if (shareData.secondBonus) {
                player[chainKey + '_secondBonus'] = shareData.secondBonus;
            }
            if (shareData.firstBonus || shareData.secondBonus) {
                player[chainKey + '_bonus'] = 
                    (shareData.firstBonus || 0) + (shareData.secondBonus || 0);
            }

        }

    };

    return () => {
        clearAllBonuses();

        const playersUpdate = _cloneDeep($players);

        shareTracker = {};
        for (const player of playersUpdate) {
            for (const chain of $chains) {
                if (player[chain.key]) {
                    const shareTrack = shareTracker[chain.key] = shareTracker[chain.key] || 
                        { players: {} };
                    shareTrack.total = (shareTrack.total || 0) + player[chain.key];
                    shareTrack.players[player.id] = { shares: player[chain.key] };
                }
            }
        }
        for (const [chainKey, shareTrack] of Object.entries(shareTracker)) {
            const sortedPlayers = Object.entries(shareTrack.players).sort(sortByShares).reverse();
            const firstPlacers = determineFirstAward(chainKey, sortedPlayers);
            const secondPlacers = determineSecondAward(chainKey, sortedPlayers, firstPlacers);

            getBonusByPlayer(chainKey, sortedPlayers, playersUpdate);

        }

        players.set(playersUpdate);
        adjustPrices();
    };
})();

const clearAll = () => {
    players.set([
        {name: '', id: 'player0' },
        {name: '', id: 'player1' },
        {name: '', id: 'player2' },
        {name: '', id: 'player3' },
        {name: '', id: 'player4' },
        {name: '', id: 'player5' }
    ]);
    adjustPrices();
};


const computeTotal = playerIndex => {
    const playersUpdate = _cloneDeep($players);
    const player = playersUpdate[playerIndex];
    let total = player.cash || 0;
    for (const chain of $chains) {
        if (player[chain.key]) {
            total += (getPrice(chain) || 0) * (player[chain.key] || 0);
            if (player[chain.key + '_bonus']) {
                total += player[chain.key + '_bonus'];
            }

        }
    }
    player.total = total;
    players.set(playersUpdate);
};

const getPlayerStockCount = (index, chainKey) => 
    ($players && $players[index] && $players[index][chainKey]) || 0;

const getPlayerCash = index => {
    return ($players && $players[index] && $players[index].cash) || 0;
};


/* 
const formatCash = value => !Number.isNaN(parseFloat(value)) 
     ? ("$ " + value).replace(/B(?=(d{3})+(?!d))/g, ',')
     : '$ ';
const parseCash =(value) => value.replace(/$s?|(,*)/g, '');
*/

const setChainLabel = (key, label) => {
    const chainsUpdate = $chains;
    const chain = chainsUpdate.find(next => next.key === key);
    chain.label = label;
    chains.set(chainsUpdate);
};

const setStock = (key, playerIndex) => e => {
    const changed = e.detail !== $players[playerIndex][key];
    if (!changed) { return; }

    const playersUpdate = $players;
    playersUpdate[playerIndex][key] = e.detail;
    players.set(playersUpdate);

    computeTotal(playerIndex);        
};

const setCash = playerIndex => e => {
    const changed = e.detail !== $players[playerIndex].cash;
    if (!changed) { return; }
    if (isNaN(e.detail)) { return; }

    const playersUpdate = $players;
    playersUpdate[playerIndex].cash = e.detail;
    players.set(playersUpdate);
    computeTotal(playerIndex);
};

const toggleRulesGrid = () => {
    rulesGridOpen.set(!$rulesGridOpen);
}

const gotBonus = player => { 
    for (const chain of $chains) {
        if (player[chain.key + '_bonus']) {
            return true;
        }
    }
    return false;
};

$:  gotBonuses = Boolean($players.find(gotBonus));
adjustPrices();

</script>

<RulesGrid 
    chains={chains}
    prices={prices} 
    open={$rulesGridOpen} 
    toggle={toggleRulesGrid} />

<div class="page-background-2"></div>
<div class="page-background"></div>
<div class="page-wrapper">

    <h1>Acquire</h1>

    <PriceTable 
        chains={chains} 
        tileCount={tileCount}
        setTiles={setTiles} 
        priceTable={priceTable} 
        setChainLabel={setChainLabel}
        bonusTable={bonusTable} />

    <PlayerTable 
        chains={$chains} 
        players={players}
        getPlayerStockCount={getPlayerStockCount}
        getPrice={getPrice}
        setStock={setStock}
        setCash={setCash}
        locale={locale}
        gotBonuses={gotBonuses}
        gotBonus={gotBonus}
        computeAllBonuses={computeAllBonuses}
        clearAllBonuses={clearAllBonuses} />

</div>


<style>
    :global(.page-wrapper) {
        font-family: 'Lato';
        position: relative;
        z-index: 20;
    }

    h1 {
        font-family: 'Oswald';
        font-weight: normal;
        padding: 0;
        color: rgb(250, 250, 250);
        width: calc(100% - 120px);
        max-width: 1000px;
        margin: 8px auto -32px auto;
        font-size: 50px;
        text-transform: uppercase;
        line-height: 0.9;
        letter-spacing: 0.05em;
        text-shadow: 3px 3px 3px rgb(0 0 0 / 40%);
    }

    /* ============ CHAIN COLORS ======================== */

    :global(.continental) { 
        background-color: rgb(208,248,250); 
        box-shadow: inset 0 0 20px 0 rgba(0,185,190,0.4); 
    }
    :global(.continental .labeler) { color: rgb(0,185,190); }
    :global(.continental .row-header .first-initial) { margin-left: -0.1em; }
    :global(.continental .row-header, .table-header .continental.player-chain-stock) { 
        background-color: rgb(0,185,190); 
        box-shadow: inset -3px 2px 20px 1px rgba(0,155,160,0.8); 
    }

    /* ---- ---- ---- ---- */

    :global(.imperial) { 
        background-color: rgb(255,204,232); 
        box-shadow: inset -3px 2px 20px 1px rgba(255,20,139,0.3); 
    }
    :global(.imperial .labeler) { color: rgb(255,20,139); }
    :global(.imperial .row-header .first-initial) { margin-left: 0.05em; }
    :global(.imperial .row-header, .table-header .imperial.player-chain-stock) { 
        background-color: rgb(255,20,139); 
        box-shadow: inset 0 0 20px 0 rgba(225,00,109,0.8); 
    }

    /* ---- ---- ---- ---- */

    :global(.american) { 
        background-color: rgb(190,210,240); 
        box-shadow: inset -3px 2px 20px 1px rgba(0,40,129,0.3); 
    }
    :global(.american .labeler) { color: rgb(0,40,129); }
    :global(.american .row-header .first-initial) { margin-left: -0.15em; }
    :global(.american .row-header, .table-header .american.player-chain-stock) { 
        background-color: rgb(0,40,129); 
        box-shadow: inset 0 0 20px 0 rgba(0,20,89,0.9); 
    }

    /* ---- ---- ---- ---- */

    :global(.festival) { 
        background-color: rgb(215,243,190); 
        box-shadow: inset -3px 2px 20px 1px rgba(0,140,110,0.3); 
    }
    :global(.festival .labeler) { color: rgb(0,140,110); }
    :global(.festival .row-header .first-initial) { margin-left: 0em; }
    :global(.festival .row-header, .table-header .festival.player-chain-stock) { 
        background-color: rgb(0,140,110); 
        box-shadow: inset 0 0 20px 0 rgba(0,110,80,0.9); 
    }

    /* ---- ---- ---- ---- */

    :global(.worldwide) { 
        background-color: rgb(235,225,190); 
        box-shadow: inset -3px 2px 20px 1px rgba(130,80,30,0.3); 
    }
    :global(.worldwide .labeler) { color: rgb(130,80,30); }
    :global(.worldwide .row-header .first-initial) { margin-left: -0.3em; }
    :global(.worldwide .row-header, .table-header .worldwide.player-chain-stock) { 
        background-color: rgb(130,80,30); 
        box-shadow: inset 0 0 20px 0 rgba(100,40,00,0.8); 
    }

    /* ---- ---- ---- ---- */

    :global(.luxor) {  
        background-color: rgb(255,220,200); 
        box-shadow: inset -3px 2px 20px 1px rgba(235,62,54,0.3); 
    }
    :global(.luxor .labeler) { color: rgb(235,62,54) }
    :global(.luxor .row-header .first-initial) { margin-left: -0.05em; }
    :global(.luxor .row-header, .table-header .luxor.player-chain-stock) {  
        background-color: rgb(235,62,54); 
        box-shadow: inset 0 0 20px 0 rgba(195,22,14,0.9);
    }

    /* ---- ---- ---- ---- */

    :global(.tower) { 
        background-color: rgb(255,255,209); 
        box-shadow: inset -3px 2px 20px 1px rgba(245,218,0,0.3); 
    }
    :global(.tower .labeler) { color: rgb(245,218,0); }
    :global(.tower .row-header .first-initial) { margin-left: -0.15em; }
    :global(.tower .row-header, .table-header .tower.player-chain-stock) { 
        background-color: rgb(245,218,0); 
        box-shadow: inset 0 0 20px 0 rgba(225,188,0,0.8); 
    }

    /* ---- ---- ---- ---- */

    :global(
        .imperial.generic .row-header .first-initial,
        .american.generic .row-header .first-initial,
        .festival.generic .row-header .first-initial,
        .worldwide.generic .row-header .first-initial,
        .luxor.generic .row-header .first-initial,
        .tower.generic .row-header .first-initial
    ) { margin-left: -0.1em; }

</style>
