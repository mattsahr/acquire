<script>
import { NumberInput } from '@svelteuidev/core';
import Labeler from 'components/labeler.svelte'
export let chains;
export let tileCount;
export let setTiles;
export let priceTable;
export let bonusTable;
export let setChainLabel;

let labelerOpen = '';

const openLabeler = key => () => {
    labelerOpen = key;
};
const closeLabeler = () => {
    labelerOpen = '';
}

</script>


<div class="price-table">

    <div class="table-header price-row">
        <div class="stock-value">Stock Price</div>
        <div class="row-header">Chain</div>
        <div class="tile-counter">Tiles</div>
        <div class="bonus-1">Majority Bonus</div>
        <div class="bonus-2">Second Place</div>
    </div>

    {#each $chains as chain, i}
        <div class={chain.key + ' price-row' + (chain.key === chain.label ? '' : ' generic')}>
            <div class="stock-value">
                {#if $priceTable[chain.key] !== '0'}
                <div class="money">
                    <div class="dollar">$</div>
                    <div class="number">{$priceTable[chain.key]}</div>
                </div>
                {/if}
            </div>
            <div class="row-header" 
                on:keypress={openLabeler(chain.key)} 
                on:click={openLabeler(chain.key)}>
                {#if labelerOpen === chain.key}
                    <Labeler setChainLabel={setChainLabel}
                        chain={chain}
                        close={closeLabeler} />

                {/if}
                <div class="trimmer">
                    <div class="first-initial">{
                        chain.label ? chain.label.slice(0,1) : chain.key.slice(0,1)
                    }</div>
                    <div class="rest-of-letters">{
                        chain.label ? chain.label.slice(1) : chain.key.slice(1)
                    }</div>
                </div>
            </div>
            <div class="tile-counter">
                <NumberInput value={$tileCount[chain.key]} placeholder="Tiles" min={0} on:change={setTiles(chain.key)} />
            </div>
            <div class="bonus-1">
                {#if $bonusTable[chain.key] && $bonusTable[chain.key].first !== '0'}
                <div class="money">
                    <div class="dollar">$</div>
                    <div class="number">
                        {$bonusTable[chain.key] && $bonusTable[chain.key].first}
                    </div>
                </div>
                {/if}
            </div>
            <div class="bonus-2">
                {#if $bonusTable[chain.key] && $bonusTable[chain.key].second !== '0'}
                <div class="money">
                    <div class="dollar">$</div>
                    <div class="number">
                        {$bonusTable[chain.key] && $bonusTable[chain.key].second}
                    </div>
                </div>
                {/if}
            </div>
        </div>
    {/each}

</div>


<style>
    .price-table {
        box-sizing: border-box;
        width: 100%;
        margin: 0 auto;
        border-radius: 0;
        padding: 20px 20px 50px 20px;
        /*      
        background-color: rgb(240, 240, 240);
        border: solid rgba(0, 0, 0, 0.5);
        border-width: 2px 0;
        */
        font-size: 2.4vw;
    }

    .price-row {
        display: flex;
        width: 100%;
        margin: 0 auto 0 auto;
        align-items: center;
        justify-content: center;
        border-bottom: solid 1px rgb(160, 160, 160);
    }

    .price-table .price-row:nth-of-type(1) {
        border-bottom: none;
    }

    .price-table .price-row:nth-of-type(2) {
        border-radius: 10px 10px 0 0;
    }

    .price-table .price-row:last-of-type {
        border-radius: 0 0 10px 10px;
    }

    .row-header {
        position: relative;
        width: 24%;
        height: max(6.6vw, 60px);
        min-width: 120px;
        margin: -1px 0 0 0;
        border-left: solid 6px rgb(255 255 255 / 60%);
        border-right: solid 6px rgb(255 255 255 / 60%);
        box-shadow: 0px 0px 1px rgb(255 255 255 / 60%);
        border-radius: 6px;
    }

    .row-header .trimmer {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        font-family: 'Oswald';
        color: rgb(255, 255, 255);
        letter-spacing: 0.05em;
        text-transform: uppercase;
        overflow: hidden;
    }

    .table-header.price-row > .row-header {
        color: rgb(100, 100, 100);
        font-size: 0.7em;
        height: 60px;
        padding: 0 0 10px 10%;
        text-align: center;
        align-items: flex-end;
        line-height: 1.05;
        text-shadow: none;
        border-left: none;
        border-right: none;
        box-shadow: none;
        color: rgb(180, 180, 180);
        opacity: 0;
    }

    .table-header.price-row > div.bonus-1,
    .table-header.price-row > div.bonus-2 {
        border: none;
    }

    .first-initial {
        font-size: 3.2em;
        font-weight: bold;
        position: absolute;
        left: 0.4em;
        top: -0.2em;
        font-family: lato;
        z-index: 10;
        opacity: 0.4;        
        text-shadow: 4px 3px 4px rgba(0, 0, 0, 0.35),
            -1px -1px 2px rgba(0, 0, 0, 0.35);

    }

    .rest-of-letters {
        z-index: 20;
        margin: 0.7em 0 0 2.1em;
        text-shadow: 3px 2px 3px rgba(0, 0, 0, 0.4);
    }

    .table-header .stock-value,
    .table-header .bonus-1,
    .table-header .bonus-2,
    .table-header .tile-counter {
        height: 60px;
        font-size: 0.7em;
        text-align: center;
        align-items: flex-end;
        padding: 0 10px 10px 10px;
        line-height: 1.05;
        color: rgb(180, 180, 180);
    }


    .table-header .tile-counter {
        padding: 0 0 10px 10px;
    }
    .tile-counter {
        width: max(9vw, 100px);
        padding: 0 0 0 10px;
        height: 6.6vw;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    :global(.tile-counter .input.defaultVariant) {
        height: Max(6vw, 54px);
        font-size: Max(calc(3.6vw - 10px), 18px);
        text-align: center;
        color: rgb(110, 120, 130);
     }

    :global(.tile-counter input::placeholder) {
        font-size: 18px;
        margin-top: -20px;
        line-height: 0.9;
    }

    .stock-value,
    .bonus-1,
    .bonus-2 {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 0 10px;
        height: max(6.6vw, 60px);
    }

    .stock-value {
        width: 20%;
    }
    .bonus-1,
    .bonus-2 {
        width: 16%;
    }


    .price-row > div.bonus-2 {
        border: solid rgb(160, 160, 160);
        border-width: 0 0 0 1px;
    }

    .money {
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 1.1em;
    }

    .money .dollar {
        font-size: 0.5em;
        padding: 0 4px 0 0;
    }

    .money .number {
        color: rgb(50, 50, 50);
    }

    .stock-value .money {

    }
    .stock-value .money .number {
        font-size: 2.4em;
        color: rgb(70, 70, 70);
        text-shadow: 1px 1px 4px rgba(255, 255, 255, 0.8);
    }



    /* ============== RESPONSIVE ======================== */

    @media screen and (max-width: 1080px) {
        .row-header {
            font-size: 26px;
        }
        .stock-value .money .number {
            font-size: 2em;
        }

    }


    @media screen and (max-width: 850px) {
        .row-header {
            font-size: 20px;
            min-width: 60px;
        }
        .row-header .first-initial {
            top: -0.2em;
        }
        .stock-value .money .number {
            font-size: 1.6em;
        }

    }

    @media screen and (max-width: 700px) {

        .table-header.price-row > div.row-header {
            font-size: 14px;
            min-width: 60px;
        }

        .table-header .stock-value,
        .table-header .bonus-1,
        .table-header .bonus-2,
        .table-header .tile-counter {
            font-size: 16px;

        }
        .row-header {
            font-size: 16px;
            min-width: 60px;
        }
        .row-header .first-initial {
            top: -0.1em;
        }
        .money {
            font-size: 18px;
        }

    }

    @media screen and (min-width: 1081px) {
        .row-header {
            width: 24%;
        }
        .stock-value {
            justify-content: flex-end;
            padding-right: 20px;
        }
        .table-header .stock-value {
            justify-content: center;
        }
        .stock-value .money .number {
            font-size: 2.6em;
            margin: -0.05em 0 0 0;
        }

    }

</style>