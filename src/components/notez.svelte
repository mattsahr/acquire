    <div class="price-table">

        <div class="table-header price-row">
            <div class="row-header">Chain</div>
            <div class="tile-counter">Tiles</div>
            <div class="stock-value">Stock Price</div>
            <div class="bonus-1">Majority Bonus</div>
            <div class="bonus-2">Second Place</div>
        </div>

        {#each chains as chain, i}
            <div class={chain.key + ' price-row'}>
                <div class="row-header">
                    <div>{chain.key}</div>
                </div>
                <div class="tile-counter">
                    <NumberInput placeholder="Tiles" min={0} on:change={setTiles(chain.key)} />
                </div>
                <div class="stock-value">
                    {#if $priceTable[chain.key] !== '0'}
                    <div class="money">
                        <div class="dollar">$</div>
                        <div class="number">{$priceTable[chain.key]}</div>
                    </div>
                    {/if}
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