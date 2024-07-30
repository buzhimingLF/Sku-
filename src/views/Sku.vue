<script setup>
import { onMounted, ref } from 'vue'
import axios from 'axios'
import bwPowerSet from './power-set'
// 商品数据
const goods = ref({})
let pathMap={}
const getGoods = async () => {
  // 1135076  初始化就有无库存的规格
  // 1369155859933827074 更新之后有无库存项（蓝色-20cm-中国）
  const res = await axios.get('http://pcapi-xiaotuxian-front-devtest.itheima.net/goods?id=1369155859933827074')
  goods.value = res.data.result
  pathMap=getPathMap(goods.value)
  // console.log(pathMap);
  initDisabledStatus(goods.value.specs,pathMap)
}
onMounted(() => getGoods())

const changeSelect=(item,val)=>{
  if(val.disabled===true) return
  if(val.selected===true){
    val.selected===false
  }else{
    item.values.forEach(item=>item.selected=false)
    val.selected=true
  }
  updateDisabledStatus(goods.value.specs,pathMap)
  // 产出sku对象数据
  const index= getSelectedValues(goods.value.specs).findIndex(item=>item===undefined)
  if(index>-1){
    // console.log('信息不完整');
    return
  }else{
    // console.log('可以产出');
    // 获取sku对象
    const key=getSelectedValues(goods.value.specs).join('-')
    const skuIds=pathMap[key]
    // console.log(skuIds);
    const skuObj=goods.value.skus.find(item=>item.id=skuIds[0])
    console.log(skuObj);//sku对象 可以传数据库
  }
}
// 生成有效路径字典对象
const getPathMap = (goods) => {
  const pathMap={}
  // 根据skus字段生成有效的sku数组
  const effectSkus=goods.skus.filter(sku=>sku.inventory>0)
  // 根据有效sku使用算法求所有匹配子级 如[1,2]=>[[1],[2],[1,2]]
  effectSkus.forEach(sku=>{
    // 获得匹配的valueName组成的数组 [1,2]
    const selectedValArr=sku.specs.map(val=>val.valueName)
    // 使用算法获得子集 [[1],[2],[1,2]]
    const valueArrPowerSet= bwPowerSet(selectedValArr)
    // 把得到的子集生成最终的路径字典对象 
    valueArrPowerSet.forEach(arr=>{
       // 根据Arr得到字符串的key，约定使用-分割 ['蓝色'，'美国'] => '蓝色-美国'
       const key = arr.join('-')
      // 给pathMap设置数据
      if (pathMap[key]) {
        pathMap[key].push(sku.id)
      } else {
        pathMap[key] = [sku.id]
      }
    })
  })
  return pathMap
}
// 初始化禁用状态
const initDisabledStatus = (specs,pathMap) => {
  specs.forEach(spec=>{
    spec.values.forEach(val=>{
      if(pathMap[val.name]){
        // 增加字段
        val.disabled=false
      }else{
        val.disabled=true
      }
    })
  
  })
}
// 获取选中匹配数组 ['黑色',undefined,undefined]
const getSelectedValues=(specs)=>{
  const arr=[]
  specs.forEach(spec=>{
    // 找到selected为true的值 并且把其name添加数组的对应位置
    const selectedVal=spec.values.find(item=>item.selected)
    arr.push(selectedVal?selectedVal.name:undefined)
  })
  return arr
}
// 切换时更新禁用状态
const updateDisabledStatus=(specs,pathMap)=>{
  specs.forEach((spec,index)=>{
    const selectedValues=getSelectedValues(specs)
    spec.values.forEach(val=>{
      selectedValues[index]=val.name
      const key=selectedValues.filter(value=>value).join('-')
      if(pathMap[key]){
        val.disabled=false
      }else{
        val.disabled=true
      }
    })
  })
}

</script>

<template>
  <div class="goods-sku">
    <dl v-for="item in goods.specs" :key="item.id">
      <dt>{{ item.name }}</dt>
      <dd>
        <template v-for="val in item.values" :key="val.name" >
          <!-- 图片类型规格 -->
          <img v-if="val.picture" :class="{selected:val.selected,disabled:val.disabled}" @click="changeSelect(item,val)" :src="val.picture"  :title="val.name">
          <!-- 文字类型规格 -->
          <span v-else :class="{selected:val.selected,disabled:val.disabled}" @click="changeSelect(item,val)">{{ val.name }}</span>
        </template>
      </dd>
    </dl>
  </div>
</template>

<style scoped lang="scss">
@mixin sku-state-mixin {
  border: 1px solid #e4e4e4;
  margin-right: 10px;
  cursor: pointer;

  &.selected {
    border-color: #27ba9b;
  }

  &.disabled {
    opacity: 0.6;
    border-style: dashed;
    cursor: not-allowed;
  }
}

.goods-sku {
  padding-left: 10px;
  padding-top: 20px;

  dl {
    display: flex;
    padding-bottom: 20px;
    align-items: center;

    dt {
      width: 50px;
      color: #999;
    }

    dd {
      flex: 1;
      color: #666;

      >img {
        width: 50px;
        height: 50px;
        margin-bottom: 4px;
        @include sku-state-mixin;
      }

      >span {
        display: inline-block;
        height: 30px;
        line-height: 28px;
        padding: 0 20px;
        margin-bottom: 4px;
        @include sku-state-mixin;
      }
    }
  }
}
</style>