<script>
import { Button , Input, NumberInput, Tooltip } from '@svelteuidev/core';

export let chains;
export let players;
export let getPlayerStockCount;
export let getPrice;
export let setStock;
export let setCash;
export let locale;
export let gotBonuses;
export let gotBonus;
export let computeAllBonuses;
export let clearAllBonuses;

const formatStockCount = value => !Number.isNaN(parseFloat(value)) ? value : 0;

const bonusTooltipWidth = (player, chain) =>
    (player[chain.key + '_firstBonus'] && player[chain.key + '_secondBonus']) ? 140 : undefined;

const composeBonusDetails = (chainKey, player) => {
    let msg = player[chainKey + '_firstBonus']
        ? 'First: $' + player[chainKey + '_firstBonus'].toLocaleString(locale)
        : '';
    if (player[chainKey + '_secondBonus']) {
        if (player[chainKey + '_firstBonus']) { msg+= '    '; }
        msg += 'Second: $' + player[chainKey + '_secondBonus'].toLocaleString(locale)
    }
    return msg;
};

const composeShareBreakout = (player, chain) =>
    player[chain.key] + ' share' + 
    ((player[chain.key] === 1 || player[chain.key] === '1') ? '' : 's') + 
    ' x $' + getPrice(chain).toLocaleString();

const composeShareSum = (player, chain) => 
    (player[chain.key] * getPrice(chain)).toLocaleString(locale);

</script>

<div class="player-table">

    <div class="table-header player-row">
        <div class="player-main">
            <div class="player-name"><div>Name</div></div>

            {#each chains as chain, i}
                <div class={'player-chain-stock ' + chain.key}>
                    <span class="first-initial">{(chain.label || chain.key).slice(0,1)}</span>
                    <span class="all-letters">{chain.label || chain.key}</span>
                </div>
            {/each}

            <div class="player-cash">Cash</div>
            <div class="player-total">Total</div>
        </div>
    </div>

    {#each $players as player, index}
        <div class="player-row">
            <div class="player-main">
                <div class="player-name">
                    <Input placeholder="Name" />
                </div>

                {#each chains as chain, i}
                    <div class={'player-chain-stock ' + chain.key}>
                        <NumberInput 
                            value={getPlayerStockCount(index, chain.key)} 
                            step={1} min={0} formatter={formatStockCount}
                            on:change={setStock(chain.key, index)} />
                    </div>
                {/each}

                <div class="player-cash">
                    <NumberInput 
                        value={player.cash || 0}
                        step={100} min={0}
                        on:change={setCash(index)} />
                </div>

                <div class="player-total">
                    <div class="dollar">$</div>
                    <div class="total-number">
                        {(player.total || 0).toLocaleString(locale)}
                    </div>
                </div>
            </div>
            <div class="player-share-value">
                    <div class="player-name"> </div>

                    {#each chains as chain, i}
                        <div class={'player-chain-stock ' + chain.key}>
                            {#if player[chain.key]}
                                <Tooltip label={composeShareBreakout(player, chain)} 
                                    wrapLines
                                    color="blue" openDelay={800} withArrow>
                                    <div class="share-value-number">
                                        {composeShareSum(player, chain)}
                                    </div>
                                </Tooltip>
                            {/if}
                        </div>
                    {/each}
                    <div class="player-cash"></div>
                    <div class="player-total"></div>

            </div>
            {#if gotBonuses}
                {#if gotBonus(player)}
                <div class="player-bonus-wrap">
                    <div class="player-bonus-overlay"></div>
                    <div class="player-bonuses">
                        <div class="player-name">bonus</div>

                        {#each chains as chain, i}
                            <div class={'player-chain-stock ' + chain.key}>
                                {#if player[chain.key + '_bonus']}
                                <Tooltip label={composeBonusDetails(chain.key, player)} 
                                    wrapLines width={bonusTooltipWidth(player, chain)}
                                    color="blue" openDelay={800} withArrow>
                                    <div class="bonus-number">
                                        {(player[chain.key + '_bonus'] || 0)
                                            .toLocaleString(locale)}
                                    </div>
                                </Tooltip>
                               {/if}
                            </div>
                        {/each}
                        <div class="player-cash"></div>
                        <div class="player-total"></div>
                    </div>
                </div>
                {/if}
            {/if}
        </div>
    {/each}

    <div class="table-footer player-row">
        <div class="player-main">
            <div class="player-name"></div>

            {#each chains as chain, i}
                <div class={'player-chain-stock ' + chain.key}></div>
            {/each}

            <div class="player-cash"></div>

            <div class="player-total button-tile">
                <div class="button-float">
                    <Button color="lime" radius="xs" size="md" ripple 
                        on:click={computeAllBonuses}>
                      Calc Bonuses
                    </Button>
                     {#if gotBonuses}
                        <Button variant="light" color="lime" radius="xl" size="xs" ripple 
                            style="margin: 1px -6px 0px -36px; opacity: 0.8;"
                            on:click={clearAllBonuses}>
                          X
                        </Button>
                     {/if}
                </div>
            </div>

        </div>
    </div>

</div>



<style>

    .player-table {
        box-sizing: border-box;
        background-color: rgb(240, 240, 240);
        width: 100%;
        margin: 200px auto 100px auto;
        border-radius: 0;
        padding: 0 20px 0 20px;
        border: solid rgba(0, 0, 0, 0.5);
        border-width: 2px 0;
    }

    .money {
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 34px;
    }

    .table-header.player-row .player-chain-stock {
        display: block;
        font-size: 15px;
        text-align: center;
        position: relative;
        height: 60px;
    }

    .table-header.player-row .player-chain-stock .first-initial {
        display: block;
        font-size: 60px;
        font-weight: bold;
        margin: -16px 1px 0 0;
        text-transform: uppercase;
        z-index: 10;
        opacity: 0.4;
        color: rgba(255, 255, 255, 0.8);
/*        text-shadow: 3px 3px 6px rgba(255, 255, 255, 0.9),
                -3px 3px 6px rgba(255, 255, 255, 0.9),
                3px -3px 6px rgba(255, 255, 255, 0.9),
                -3px -3px 6px rgba(255, 255, 255, 0.9);
*/    }

    .all-letters {
        display: block;
        z-index: 20;
        position: absolute;
        top: calc(50% - 3px);
        width: 100%;
        text-transform: capitalize;
        color: rgb(255, 255, 255);
        text-shadow: 4px 4px 6px rgba(110, 110, 110, 0.4),
                -4px 4px 6px rgba(110, 110, 110, 0.4),
                4px -4px 6px rgba(110, 110, 110, 0.4),
                -4px -4px 6px rgba(110, 110, 110, 0.4);
    }

    :global(.player-row .input.defaultVariant) {
        color: rgb(90, 90, 90);
        height: 40px;
        font-size: 20px;
    }

    :global(.player-row .player-chain-stock .input.defaultVariant) {
        background-color: rgba(255, 255, 255, 0.5);
    }

    .player-name {
        width: 19%;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    .player-row {
        border: solid rgb(120, 120, 120);
        border-width: 0 0 1px 0;
        padding: 0 20px;
        margin: 0 -20px;
    }

    .player-row:nth-child(even) {
        background-color: rgb(226, 226, 228);
    }

    .player-row .player-main,
    .player-row .player-bonuses,
    .player-row .player-share-value {
        display: flex;
        padding: 0;
        max-width: 1200px;
        margin: 0 auto;
    }



    .player-chain-stock,
    .player-cash,
    .player-total {
        font-size: 20px;
        display: flex;
        justify-content: center;
        align-items: center;
    }



    .player-chain-stock {
        width: 8%;
        min-width: 80px;
        max-width: 120px;
        box-shadow: inset 0 0 20px 0 rgba(0,0,0,0.1);
    }


    .player-cash,
    .player-total {
        width: 12%;
        max-width: 130px;
    }

    .player-name,
    .player-chain-stock,
    .player-cash,
    .player-total {
        padding: 10px 4px;
        height: 54px;
    }
    .player-total {
        pointer-events: none;
        justify-content: flex-end;
        position: relative;

    }

    .player-total .dollar {
        font-size: 3.8em;
        font-weight: bold;
        opacity: 0.03;      
        position: absolute;
        left: 16px;
        top: -10px;
    }

    .player-row .player-share-value {
        margin: -3px auto 0 auto;
    }

    .player-bonus-wrap {
        position: relative;
    }

    .player-bonus-overlay {
        background: rgba(0, 0, 0, 0.15);
        position: absolute;
        top: 0;
        bottom: 0;
        width: calc(100% + 40px);
        pointer-events: none;
        margin: 0 -20px 0 -20px;
    }

    .player-bonuses .player-name,
    .player-bonuses .player-chain-stock,
    .player-bonuses .player-cash,
    .player-bonuses .player-total,

    .player-share-value .player-name,
    .player-share-value .player-chain-stock,
    .player-share-value .player-cash,
    .player-share-value .player-total {
        padding: 0 4px;
        height: 22px;
        font-size: 14px;
        letter-spacing: 0.1em;
        margin: -4px 0 0 0;
        line-height: 1;
    }

    .player-share-value .player-name,
    .player-bonuses .player-name {
        font-weight: bold;
        text-transform: uppercase;
        margin: -2px 0 -2px 0;
        letter-spacing: .4em;
        font-size: 16px;
        opacity: 0.2;
    }

    .player-bonuses .player-chain-stock,
    .player-share-value .player-chain-stock {
        justify-content: flex-end;
    }

    .player-bonuses .player-chain-stock {
        padding: 4px 4px 0 4px;
    }


    .player-share-value .share-value-number,
    .player-bonuses .bonus-number {
        padding: 2px 4px;
        border-radius: 4px;
        cursor: pointer;
        opacity: 0.7;
    }

    .player-share-value .share-value-number:hover,
    .player-bonuses .bonus-number:hover {
        opacity: 1;
        background-color: rgba(255, 255, 255, 0.3);
    }

    .table-footer.player-row .player-name,
    .table-footer.player-row .player-chain-stock,
    .table-footer.player-row .player-cash,
    .table-footer.player-row .player-total {
        height: 52px;
    }
    .table-footer.player-row {
        border: none;
    }

    .player-total.button-tile {
        pointer-events: all;
        position: relative;
    }

    .player-total .button-float {
        position: absolute;
        right: 0px;
        width: 280px;
        display: flex;
        justify-content: flex-end;
    }

</style>