<script>
import Rules from 'components/rules.svelte';
export let open;
export let toggle;
export let chains;

let showRules = false;

const prices = [
    // { mmin:  0, mmax:  0, lmin:  0, lmax:  0, min:  0, max:  1, value:    0, first:     0 },
    { mmin:  0, mmax:  1, lmin:  0, lmax:  0, min:  2, max:  2, value:  200, first:  2000 },
    { mmin:  2, mmax:  2, lmin:  0, lmax:  0, min:  3, max:  3, value:  300, first:  3000 },
    { mmin:  3, mmax:  3, lmin:  2, lmax:  2, min:  4, max:  4, value:  400, first:  4000 },
    { mmin:  4, mmax:  4, lmin:  3, lmax:  3, min:  5, max:  5, value:  500, first:  5000 },
    { mmin:  5, mmax:  5, lmin:  4, lmax:  4, min:  6, max: 10, value:  600, first:  6000 },
    { mmin:  6, mmax: 10, lmin:  5, lmax:  5, min: 11, max: 20, value:  700, first:  7000 },
    { mmin: 11, mmax: 20, lmin:  6, lmax: 10, min: 21, max: 30, value:  800, first:  8000 },
    { mmin: 21, mmax: 30, lmin: 11, lmax: 20, min: 31, max: 40, value:  900, first:  9000 },
    { mmin: 31, mmax: 40, lmin: 21, lmax: 30, min: 41, max: 99, value: 1000, first: 10000 },
    { mmin: 41, mmax: 99, lmin: 31, lmax: 40, min:  0, max:  0, value: 1100, first: 11000 },
    { mmin:  0, mmax:  0, lmin: 41, lmax: 99, min:  0, max:  0, value: 1200, first: 12000 }
];

$:  budgets = Object.values($chains).filter(chain => chain.tier === 'budget');
$:  mids = Object.values($chains).filter(chain => chain.tier === 'mid');
$:  luxi = Object.values($chains).filter(chain => chain.tier === 'lux');

const locale = 'en-US';

const toggleRules = () => showRules = !showRules;

</script>

<div class={'open-me' + (open ? ' hidden' : '')}
    on:keypress={toggle} on:click={toggle}>
        Price <span class="grid-label">Grid</span>
</div>

<div class={'rules-grid-modal' + (open ? ' open' : '')}>
    <div class="modal-background" />
    <div class="modal-background-2" />
    <div class="close-me" on:keypress={toggle} on:click={toggle}>X</div>

    <div class="rules-grid">

            <div class="header-row">
                <div class="spacer" />
                <div class="chain-column budgets">
                    {#each budgets as chain, i}
                        <div class={'chain-label ' + chain.key}>{chain.label || chain.key}</div>
                    {/each}
                </div>
                <div class="chain-column mids">
                    {#each mids as chain, i}
                        <div class={'chain-label ' + chain.key}>{chain.label || chain.key}</div>
                    {/each}
                </div>
                <div class="chain-column luxi">
                    {#each luxi as chain, i}
                        <div class={'chain-label ' + chain.key}>{chain.label || chain.key}</div>
                    {/each}
                </div>
                <div class="price-column">
                    Price per share
                </div>
                <div class="bonuses-column">
                    <div class="bonus-title">Shareholder Bonuses</div>
                    <div class="bonus-type majority">Majority</div>
                    <div class="bonus-type minority">Minority</div>
                </div>
            </div>

            {#each prices as price, i}
                <div class="data-row">
                    <div class="spacer" />

                    <div class="chain-column budgets">
                        {#if price.min} 
                            {#if (price.min !== price.max) && (price.max < 41)}
                                <div class="chain-tile-count">
                                    {price.min} – {price.max}
                                </div>
                            {:else}
                                <div class="chain-tile-count">
                                    {price.max > 41 ? '41+' : price.max}
                                </div>
                            {/if}
                        {:else}
                            <div class="chain-tile-count nada"> — </div>
                        {/if}
                    </div>
                    <div class="chain-column mids">
                        {#if price.mmin} 
                            {#if (price.mmin !== price.mmax) && (price.mmax < 41)}
                                <div class="chain-tile-count">
                                    {price.mmin} – {price.mmax}
                                </div>
                            {:else}
                                <div class="chain-tile-count">
                                    {price.mmax > 41 ? '41+' : price.mmax}
                                </div>
                            {/if}
                        {:else}
                            <div class="chain-tile-count nada"> — </div>
                        {/if}
                    </div>
                    <div class="chain-column luxi">
                        {#if price.lmin} 
                            {#if (price.lmin !== price.lmax) && (price.lmax < 41)}
                                <div class="chain-tile-count">
                                    {price.lmin} – {price.lmax}
                                </div>
                            {:else}
                                <div class="chain-tile-count">
                                    {price.lmax > 41 ? '41+' : price.lmax}
                                </div>
                            {/if}
                        {:else}
                            <div class="chain-tile-count nada"> — </div>
                        {/if}
                    </div>
                    <div class="price-column">
                        {price.value.toLocaleString(locale)}
                    </div>
                    <div class="bonuses-column">
                        {#if price.first} 
                            <div class="bonus-type majority">{price.first.toLocaleString(locale)}</div>
                            <div class="bonus-type minority">{(price.first/2).toLocaleString(locale)}</div>
                        {:else}
                            <div class="bonus-type majority nada"> — </div>
                            <div class="bonus-type minority nada"> — </div>
                        {/if}
                    </div>

                </div>
            {/each}

            <Rules />

    </div>
</div>

<style>

    .open-me {
        position: absolute;
        top: 1%;
        right: 1%;
        padding: 0.5%;
        border-radius: 14px;
        width: Max(3.5vw, 36px);
        font-size: Max(0.9vw, 10px);
        z-index: 40;
        color: #e0e0e0;
        cursor: pointer;
        background-color: rgba(0, 0, 0, 0.3);
        font-family: 'Lato';
        text-transform: uppercase;
    }

    .open-me:hover {
        color: #f0f0f0;
        background-color: #101010;
    }

    .grid-label {
        letter-spacing: 0.1em;
    }

    .open-me.hidden {
        display: none;
    }
    .rules-grid-modal {
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: 100;
        display: none;
        font-size: max(1rem, 2vw);
        font-family: 'Lato';
    }

    .rules-grid-modal.open {
        display: block;
    }

    .budgets, .luxi {
        background-color: rgba(0, 0, 0, 0.07);
    }

    .rules-grid {
        position: fixed;
        z-index: 10;
        top: 3%;
        right: 2%;
        bottom: 2%;
        left: 2%;
        padding: 20px;
        margin: 0 auto;
        background-color: #e0e0e0;
        border-radius: 4px;
        overflow: auto;
        color: #505050;
    }

    .close-me {
        position: fixed;
        top: 1%;
        right: 1%;
        padding: 1% 2%;
        border-radius: 3px;
        font-size: 1.4em;
        z-index: 20;
        color: #a0a0a0;
        cursor: pointer;
        background-color: #e0e0e0;
    }

    .close-me:hover {
        color: #101010;
        border-radius: 8px;
        background-color: #d0e8e0;
    }

    .spacer {
        width: 4%;
    }

    .chain-label {
        text-transform: capitalize;
        text-align: left;
        font-size: 1em;
        margin: 0px 0px 4px 0px;
        width: 100%;
        padding: 4px 4px 4px 12px;
        display: flex;
        align-items: center;
        border-radius: 4px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .header-row,
    .data-row {
        width: 100%;
        display: flex;
        text-align: right;
    }

    .header-row {
        border: solid #c0c0c0;
        border-width: 0 0 1px 0;
    }

    .data-row {
        border: solid #c0c0c0;
        border-width: 0 0 1px 0;
    }   
    
    .data-row:nth-child(even) {
        background-color: #d0d0d0;
    } 

    .chain-column, 
    .price-column {
        border: solid #c0c0c0;
        border-width: 0 1px 0 0;
        padding: 0.6% 1%;
    }

    .chain-column {
        width: 16%;
    } 
    .price-column {
        width: 20%;
    }


    .chain-tile-count.nada,
    .bonus-type.nada {
        opacity: 0.2;
    }

    .header-row .chain-column {
        display: flex;
        flex-wrap: wrap;
    }

    .header-row .spacer {
        border: solid #c0c0c0;
        border-width: 1px 0 0 1px;
    }

    .header-row .chain-column.mids {
        border: solid #c0c0c0;
        border-width: 1px 0 0 0;
    }

    .header-row .price-column {
        font-size: 0.8em;
        display: flex;
        justify-content: center;
        align-items: flex-end;
        padding: 4px 4px 2% 4px;
        border: solid #c0c0c0;
        border-width: 1px 1px 0 0;
    }

    .header-row .bonuses-column {
        font-size: 0.8em;
        padding: 0;
        align-items: flex-end;
        border: solid #c0c0c0;
        border-width: 1px 1px 0 0;
    }

    .header-row .bonuses-column .bonus-type {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 48%;
        height: 3em;
    }


    .bonuses-column .bonus-type:last-of-type {
        border: solid #c0c0c0;
        border-width: 0 0 0 1px;
    }

    .bonuses-column {
        width: 22%;
        border: solid #c0c0c0;
        border-width: 0 1px 0 0;
    }

    .bonuses-column {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-around;
        align-items: center;
    }
    .bonuses-column .bonus-title {
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        text-align: center;
        border: solid #c0c0c0;
        border-width: 0 0 1px 0;
    }
    .data-row .bonuses-column .bonus-type {
        width: 48%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        padding: 0 4% 0 0;
    }
</style>

