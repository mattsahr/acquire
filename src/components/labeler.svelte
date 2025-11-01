<script>
import OutClick from 'svelte-outclick';
import { Input } from '@svelteuidev/core';
import FaRegBuilding from 'svelte-icons/fa/FaRegBuilding.svelte'
export let setChainLabel;
export let chain;
export let close;

const onBlur = e => {
    const label = e.target.value;
    setChainLabel(chain.key, label);
};

const handleKeyPress = (e) => {
    if (e?.key === 'Enter') {
        e.target.blur();
        setTimeout(()=> { close(); }, 50);
    }
};

const woot = 'yup';

</script>

<OutClick on:outclick={close}>
    <div class="labeler">
        <div class={'inner-background ' + chain.key} />
        <div class={'chain-header ' + chain.key}>
            <FaRegBuilding />
            <div class="label">Chain Name</div>
        </div>
        <input 
            autofocus
            value={chain.label || chain.key} 
            on:keypress={handleKeyPress}
            on:blur={onBlur} 
            placeholder={chain.key}  />
        <div class="input-wrap"></div>
    </div>
</OutClick>

<style>

    .labeler {
        position: absolute;
        width: 120%;
        height: Max(160px, 11.4vw);
        min-width: 200px;
        min-height: 130px;
        background-color: #e0e0e0;
        z-index: 100;
        top: -40%;
        left: -10%;
        border: solid 1px;
        border-radius: 6px;
        box-shadow: 2px 2px 8px rgba(0, 0, 0, 0.3);

    }

    .inner-background {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        opacity: 0.3;

    }

    .chain-header {
        position: relative;
        z-index: 10;
        display: flex;
        align-items: center;
        font-size: Max(2vw, 20px);
        text-transform: uppercase;
        border-radius: 6px 6px 0 0;
        height: Max(3.6vw, 38px);
    }

    :global(.labeler .chain-header svg) {
        height:  Max(2vw, 20px);
        width:  Max(2vw, 20px);
        padding: 1vw;
    }

    input {
        position: relative;
        z-index: 10;
        opacity: 0.8;
        border: solid 1px #d0d0d0;
        border-radius: 4px;
        height: Max(28px, 5vw);
        padding: Max(1vw, 10px);
        font-size: Max(2.5vw, 18px);
        width: calc(100% - 1vw);
        margin: Max(12px, 0.8vw) 0.5vw;
        box-sizing: border-box;
        text-transform: capitalize;
        color: #101010;
        letter-spacing: 0.01em;
        font-family: monospace;
    }

     input:focus{
        outline: none;
    }

</style>